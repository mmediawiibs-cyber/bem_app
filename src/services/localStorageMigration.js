// Pembersihan satu kali data simulasi lama. Data anggota dan data baru buatan pengguna tidak dihapus.
const DEMO_DATA_CLEANUP_VERSION = 'clean-demo-seeds-2026-12-v1';

export function runLocalDataMigration() {
try {
  if (window.localStorage.getItem('bem_stit_demo_cleanup_version') !== DEMO_DATA_CLEANUP_VERSION) {
    const demoIdsByKey = {
      'bem_stit_proker_list_v1': new Set(['prk-1', 'prk-2', 'prk-3', 'prk-4']),
      'bem_stit_dana_program_v1': new Set(['dp-001']),
      'bem_stit_pengeluaran_program_v1': new Set(['ep-001']),
      'bem_stit_uang_muka_v1': new Set(['um-001'])
    };
    Object.entries(demoIdsByKey).forEach(([key, demoIds]) => {
      const raw = window.localStorage.getItem(key);
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          window.localStorage.setItem(key, JSON.stringify(parsed.filter(item => !demoIds.has(String(item?.id)))));
        }
      } catch (error) {
        console.warn('Data lokal lama tidak dapat dibaca:', key, error);
      }
    });
    window.localStorage.setItem('bem_stit_demo_cleanup_version', DEMO_DATA_CLEANUP_VERSION);
  }
} catch (error) {
  console.warn('Pembersihan data simulasi lokal tidak dapat diselesaikan:', error);
}
}
