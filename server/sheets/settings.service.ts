import { randomInt } from 'node:crypto';
import type { BusinessSettings, ProfileSettings } from '../../shared/types';
import type { SheetsRepositoryService, SpreadsheetRequest } from './sheets.service.js';

export const BUSINESS_SETTINGS_TAB_NAME = 'Configuración de negocio';
export const PROFILE_SETTINGS_TAB_NAME = 'Configuración de perfil';
export const PROFILE_SETTINGS_TAB_ALTERNATIVE_NAME = 'Configuración del perfil';

const businessFields = {
  name: ['Nombre comercial', 'Nombre del negocio', 'Nombre', 'name'],
  legalName: ['Nombre según el RUT', 'Nombre según RUT', 'Nombre según el Registro Único Tributario', 'Razón social', 'legalName'],
  nit: ['NIT', 'Identificación tributaria'],
  slogan: ['Eslogan', 'slogan'],
  description: ['Descripción', 'description'],
  email: ['Correo electrónico', 'Correo', 'email'],
  phone: ['Teléfono', 'Celular', 'phone'],
  website: ['Sitio web', 'Página web', 'website'],
  address: ['Dirección', 'address'],
  city: ['Ciudad', 'Municipio', 'city'],
  region: ['Departamento o región', 'Departamento', 'Región', 'region'],
  country: ['País', 'country'],
  postalCode: ['Código postal', 'postalCode'],
} satisfies Record<Exclude<keyof BusinessSettings, 'logo'>, string[]>;

const profileFields = {
  username: ['Usuario', 'Nombre de usuario', 'username'],
  fullName: ['Nombre completo', 'Nombre', 'fullName'],
  email: ['Correo electrónico', 'Correo', 'email'],
  phone: ['Teléfono', 'Celular', 'phone'],
  role: ['Cargo', 'Rol', 'role'],
  address: ['Dirección', 'address'],
  bio: ['Biografía', 'Acerca de', 'bio'],
} satisfies Record<Exclude<keyof ProfileSettings, 'photo'>, string[]>;

const businessTab = {
  title: BUSINESS_SETTINGS_TAB_NAME,
  alternativeTitle: 'Configuración del negocio',
  fields: businessFields,
  imageLabel: 'Logo',
};

const profileTab = {
  title: PROFILE_SETTINGS_TAB_NAME,
  alternativeTitle: PROFILE_SETTINGS_TAB_ALTERNATIVE_NAME,
  fields: profileFields,
  imageLabel: 'Foto de perfil',
};

// Keep each cell below Sheets' character limit. All 35 cells together can
// hold the base64 data URL for a 1 MiB upload.
const IMAGE_CELL_SIZE = 40_000;
const IMAGE_CELL_COUNT = 35;

interface TabDefinition<Key extends string> {
  title: string;
  alternativeTitle: string;
  fields: Record<Key, string[]>;
  imageLabel: string;
}

interface SheetProperties {
  sheetId: number;
  title: string;
  gridProperties: { columnCount: number; rowCount: number };
}

interface TabLayout<Key extends string> {
  sheetId: number;
  title: string;
  fields: Record<Key, number>;
  imageColumns: number[];
  lastColumn: number;
}

type SheetCell = { userEnteredValue: { stringValue: string } } | Record<string, never>;
type SheetRequest = Record<string, unknown>;

function normalize(value: string): string {
  return value.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function columnLabel(index: number): string {
  let label = '';
  for (let column = index + 1; column > 0; column = Math.floor((column - 1) / 26)) {
    label = String.fromCharCode(65 + (column - 1) % 26) + label;
  }
  return label;
}

function sheetRange(title: string, range: string): string {
  return encodeURIComponent(`'${title.replace(/'/g, "''")}'!${range}`);
}

function sheetCell(value: string): SheetCell {
  return value ? { userEnteredValue: { stringValue: value } } : {};
}

function updateRowCells(
  sheetId: number,
  rowIndex: number,
  columnIndex: number,
  values: SheetCell[]
): SheetRequest {
  return {
    updateCells: {
      start: { sheetId, rowIndex, columnIndex },
      rows: [{ values }],
      fields: 'userEnteredValue',
    },
  };
}

async function spreadsheetBatch(request: SpreadsheetRequest, requests: SheetRequest[]): Promise<void> {
  const response = await request(':batchUpdate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests }),
  });
  if (!response.ok) {
    throw new Error(`No se pudo actualizar la configuración en Google Sheets (HTTP ${response.status}).`);
  }
}

async function readValues(request: SpreadsheetRequest, title: string, range: string): Promise<string[][]> {
  const response = await request(`/values/${sheetRange(title, range)}`);
  if (!response.ok) {
    throw new Error(`No se pudo leer la pestaña ${title} (HTTP ${response.status}).`);
  }
  const data = await response.json() as { values?: unknown[][] };
  return (data.values ?? []).map((row) => row.map((value) => String(value ?? '')));
}

async function listSheets(request: SpreadsheetRequest): Promise<SheetProperties[]> {
  const response = await request('?fields=sheets.properties(sheetId,title,gridProperties(columnCount,rowCount))');
  if (!response.ok) {
    throw new Error(`No se pudieron consultar las pestañas de Google Sheets (HTTP ${response.status}).`);
  }
  const result = await response.json() as { sheets?: { properties: SheetProperties }[] };
  return (result.sheets ?? []).map(({ properties }) => properties);
}

function existingTab<Key extends string>(
  sheets: SheetProperties[],
  tab: TabDefinition<Key>
): SheetProperties | undefined {
  const names = [normalize(tab.title), normalize(tab.alternativeTitle)];
  return sheets.find((sheet) => sheet.title === tab.title)
    ?? sheets.find((sheet) => names.includes(normalize(sheet.title)));
}

function settingsLayout<Key extends string>(
  sheetId: number,
  title: string,
  tab: TabDefinition<Key>,
  headers: string[],
  nextColumn: number
): { layout: TabLayout<Key>; additions: string[] } {
  const existingHeaders = headers.map(normalize);
  const additions: string[] = [];
  const findOrAddColumn = (labels: string[]) => {
    for (const label of labels) {
      const existing = existingHeaders.indexOf(normalize(label));
      if (existing >= 0) return existing;
    }
    const column = nextColumn + additions.length;
    additions.push(labels[0]);
    return column;
  };

  const fields = {} as Record<Key, number>;
  for (const key of Object.keys(tab.fields) as Key[]) {
    fields[key] = findOrAddColumn(tab.fields[key]);
  }
  const imageColumns = Array.from({ length: IMAGE_CELL_COUNT }, (_, index) => {
    if (index > 0) return findOrAddColumn([`${tab.imageLabel} (parte ${index + 1})`]);
    const aliases = tab.imageLabel === 'Logo' ? ['Logotipo', 'URL del logo'] : ['Foto', 'URL de la foto', 'photo'];
    return findOrAddColumn([tab.imageLabel, ...aliases]);
  });
  const lastColumn = Math.max(...Object.values<number>(fields), ...imageColumns);
  return { layout: { sheetId, title, fields, imageColumns, lastColumn }, additions };
}

async function configureExistingTab<Key extends string>(
  request: SpreadsheetRequest,
  tab: TabDefinition<Key>,
  sheet: SheetProperties
): Promise<TabLayout<Key>> {
  const [headers = []] = await readValues(request, sheet.title, '1:1');
  const { columnCount, rowCount } = sheet.gridProperties;
  // Add missing headers past the existing grid to avoid writing to any
  // user-entered data in columns that did not have a label in the first row.
  const { layout, additions } = settingsLayout(sheet.sheetId, sheet.title, tab, headers, columnCount);
  const requests: SheetRequest[] = [];
  if (additions.length || rowCount < 2) {
    requests.push({
      updateSheetProperties: {
        properties: {
          sheetId: sheet.sheetId,
          gridProperties: { columnCount: columnCount + additions.length, rowCount: Math.max(2, rowCount) },
        },
        fields: 'gridProperties.columnCount,gridProperties.rowCount',
      },
    });
  }
  if (additions.length) {
    requests.push(updateRowCells(sheet.sheetId, 0, columnCount, additions.map(sheetCell)));
  }
  if (requests.length) await spreadsheetBatch(request, requests);
  return layout;
}

async function prepareTab<Key extends string>(
  request: SpreadsheetRequest,
  tab: TabDefinition<Key>
): Promise<TabLayout<Key>> {
  const sheets = await listSheets(request);
  const existing = existingTab(sheets, tab);
  if (existing) return configureExistingTab(request, tab, existing);

  const existingIds = new Set(sheets.map(({ sheetId }) => sheetId));
  let sheetId: number;
  do {
    sheetId = randomInt(1, 2_147_483_647);
  } while (existingIds.has(sheetId));
  const { layout, additions } = settingsLayout(sheetId, tab.title, tab, [], 0);
  try {
    await spreadsheetBatch(request, [
      {
        addSheet: {
          properties: {
            sheetId,
            title: tab.title,
            gridProperties: { rowCount: 100, columnCount: additions.length, frozenRowCount: 1 },
          },
        },
      },
      updateRowCells(sheetId, 0, 0, additions.map(sheetCell)),
      {
        updateDimensionProperties: {
          range: { sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: layout.imageColumns[0] + 1 },
          properties: { pixelSize: 180 },
          fields: 'pixelSize',
        },
      },
      {
        updateDimensionProperties: {
          range: {
            sheetId,
            dimension: 'COLUMNS',
            startIndex: layout.imageColumns[1],
            endIndex: additions.length,
          },
          properties: { hiddenByUser: true },
          fields: 'hiddenByUser',
        },
      },
    ]);
    return layout;
  } catch (error) {
    // A second instance may have created the same tab after our read.
    const created = existingTab(await listSheets(request), tab);
    if (created) return configureExistingTab(request, tab, created);
    throw error;
  }
}

function readFields<Key extends string>(layout: TabLayout<Key>, row: string[]): Record<Key, string> {
  const values = {} as Record<Key, string>;
  for (const key of Object.keys(layout.fields) as Key[]) {
    values[key] = row[layout.fields[key]] ?? '';
  }
  return values;
}

function readImage<Key extends string>(layout: TabLayout<Key>, row: string[]): string {
  return layout.imageColumns.map((column) => row[column] ?? '').join('');
}

async function readSettingsRow<Key extends string>(
  request: SpreadsheetRequest,
  layout: TabLayout<Key>,
  rowNumber: number
): Promise<string[]> {
  const [row = []] = await readValues(request, layout.title, `A${rowNumber}:${columnLabel(layout.lastColumn)}${rowNumber}`);
  return row;
}

function rowCells<Key extends string>(
  layout: TabLayout<Key>,
  fields: Record<Key, string>,
  image: string
): Map<number, SheetCell> {
  if (image.length > IMAGE_CELL_COUNT * IMAGE_CELL_SIZE) {
    throw new Error('La imagen excede el tamaño permitido para Google Sheets.');
  }
  const values = new Map<number, SheetCell>();
  for (const key of Object.keys(layout.fields) as Key[]) {
    values.set(layout.fields[key], sheetCell(fields[key]));
  }
  layout.imageColumns.forEach((column, index) => {
    values.set(column, sheetCell(image.slice(index * IMAGE_CELL_SIZE, (index + 1) * IMAGE_CELL_SIZE)));
  });
  return values;
}

async function saveSettingsRow<Key extends string>(
  request: SpreadsheetRequest,
  layout: TabLayout<Key>,
  rowNumber: number | null,
  fields: Record<Key, string>,
  image: string
): Promise<void> {
  const values = rowCells(layout, fields, image);
  if (rowNumber === null) {
    const row = Array.from({ length: layout.lastColumn + 1 }, (_, index) => values.get(index) ?? {});
    await spreadsheetBatch(request, [{
      appendCells: { sheetId: layout.sheetId, rows: [{ values: row }], fields: 'userEnteredValue' },
    }]);
    return;
  }

  const requests = [];
  for (const [column, cell] of values) {
    requests.push(updateRowCells(layout.sheetId, rowNumber - 1, column, [cell]));
  }
  await spreadsheetBatch(request, requests);
}

type ProfileLayout = TabLayout<keyof typeof profileFields>;

async function profileRowNumber(
  request: SpreadsheetRequest,
  layout: ProfileLayout,
  username: string
): Promise<number | null> {
  const column = columnLabel(layout.fields.username);
  const rows = await readValues(request, layout.title, `${column}2:${column}`);
  for (let index = rows.length - 1; index >= 0; index--) {
    if (rows[index][0]?.trim() === username) return index + 2;
  }
  return null;
}

export class SettingsSheetsService {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly repository: SheetsRepositoryService) {}

  private run<T>(action: (request: SpreadsheetRequest) => Promise<T>): Promise<T> {
    const operation = this.queue.then(() => this.repository.withAuthenticatedSpreadsheet(action));
    this.queue = operation.catch(() => undefined);
    return operation;
  }

  ensureSheets(): Promise<void> {
    return this.run(async (request) => {
      await prepareTab(request, businessTab);
      await prepareTab(request, profileTab);
    });
  }

  getBusinessSettings(): Promise<BusinessSettings> {
    return this.run(async (request) => {
      const layout = await prepareTab(request, businessTab);
      const row = await readSettingsRow(request, layout, 2);
      return { ...readFields(layout, row), logo: readImage(layout, row) };
    });
  }

  saveBusinessSettings(settings: BusinessSettings): Promise<BusinessSettings> {
    return this.run(async (request) => {
      const layout = await prepareTab(request, businessTab);
      await saveSettingsRow(request, layout, 2, settings, settings.logo);
      return settings;
    });
  }

  getProfileSettings(username: string): Promise<ProfileSettings> {
    return this.run(async (request) => {
      const layout = await prepareTab(request, profileTab);
      const rowNumber = await profileRowNumber(request, layout, username);
      const row = rowNumber === null ? [] : await readSettingsRow(request, layout, rowNumber);
      return { ...readFields(layout, row), username, photo: readImage(layout, row) };
    });
  }

  saveProfileSettings(username: string, settings: Omit<ProfileSettings, 'username'>): Promise<ProfileSettings> {
    return this.run(async (request) => {
      const layout = await prepareTab(request, profileTab);
      const rowNumber = await profileRowNumber(request, layout, username);
      const profile = { ...settings, username };
      await saveSettingsRow(request, layout, rowNumber, profile, profile.photo);
      return profile;
    });
  }
}
