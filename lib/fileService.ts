import { Directory, Encoding, Filesystem, ReadFileResult } from '@capacitor/filesystem';

const ROOT = 'warehouse';

export const FileService = {
  async ensureDir() {
    try {
      await Filesystem.mkdir({ path: ROOT, directory: Directory.Data, recursive: true });
    } catch {
      // ignore already exists
    }
  },

  async listJsonFiles(): Promise<string[]> {
    await this.ensureDir();
    const res = await Filesystem.readdir({ path: ROOT, directory: Directory.Data });
    return res.files
      .filter((f) => typeof f.name === 'string' && f.name.endsWith('.json'))
      .map((f) => f.name as string);
  },

  async readFile<T = any>(filename: string): Promise<T> {
    const res: ReadFileResult = await Filesystem.readFile({
      path: `${ROOT}/${filename}`,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });

    // ⚠ Проверяем тип данных
    let data: string;
    if (typeof res.data === 'string') {
      data = res.data;
    } else if (res.data instanceof Blob) {
      data = await res.data.text(); // конвертируем Blob в string на вебе
    } else {
      throw new Error('Unexpected file data type');
    }

    return JSON.parse(data);
  },

  async writeFile(filename: string, data: unknown) {
    await this.ensureDir();
    await Filesystem.writeFile({
      path: `${ROOT}/${filename}`,
      directory: Directory.Data,
      data: JSON.stringify(data, null, 2),
      encoding: Encoding.UTF8,
    });
  },
};
