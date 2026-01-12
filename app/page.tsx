'use client';
// import { useEnsureWarehouseFolder } from '@/lib/utils';

export default function Home() {
  // useEnsureWarehouseFolder();

  // useEffect(() => {
  //   const init = async () => {
  //     try {
  //       await Filesystem.stat({
  //         path: 'warehouse',
  //         directory: Directory.Data,
  //       });

  //       console.log('📁 warehouse уже существует ', `${Directory.Data}`);
  //     } catch {
  //       console.log('❌ нет warehouse, создаём...');
  //       await Filesystem.mkdir({
  //         path: 'warehouse',
  //         directory: Directory.Data,
  //         recursive: true,
  //       });
  //       console.log('✅ warehouse создан', `${Directory.Data}`);
  //     }
  //   };

  //   init();
  // }, []);
  return (
    <div className="">
      <div></div>
    </div>
  );
}
