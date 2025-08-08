// app/page.tsx or wherever your homepage is
import Image from 'next/image';
import axios from 'axios';
import Taskbar from '../components/Taskbar';

function groupByPositionPrefix(blocks) {
  const grouped = {};
  blocks.forEach((block) => {
    const prefix = String(block.position || '').split('-')[0];
    if (!prefix) return;
    if (!grouped[prefix]) grouped[prefix] = [];
    grouped[prefix].push(block);
  });

  return Object.entries(grouped)
    .map(([prefix, group]) => ({
      prefix,
      blocks: group.sort((a, b) =>
        String(a.position).localeCompare(String(b.position))
      ),
    }))
    .sort((a, b) => Number(a.prefix) - Number(b.prefix));
}

export default async function HomePage() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  const countryCode = 'IN';

  let blocks = [];

  try {
    const res = await axios.get(`${baseUrl}/api/layout-blocks`, {
      params: { country_code: countryCode },
      headers: { 'Cache-Control': 'no-cache' },
    });
    blocks = res.data.filter((b) => b.is_active);
  } catch (err) {
    console.error('Error fetching blocks:', err.message);
  }

  const groupedBlocks = groupByPositionPrefix(blocks);
  const bannerBlock = blocks.find((b) => b.type === 'main_banner');
  const gridGroups = groupedBlocks.filter((g) =>
    g.blocks.length > 0 && g.blocks.every((b) => b.type === 'grid_4x4')
  );
  console.log(bannerBlock)
  const firstGridGroup = gridGroups[0];
  const remainingGridGroups = gridGroups.slice(1);

  return (
    <>
      <Taskbar />

      <main className="flex flex-col items-center bg-gray-100 pt-[64px]">
        {/* Banner */}
        <div
          className="relative w-full max-w-[1400px] h-[500px] overflow-visible z-0"
          style={{ backgroundColor: bannerBlock?.metadata?.backgroundColor || '#f3f4f6' }}
        >
          <Image
            src={
              bannerBlock?.items?.[0]?.image 
              
            }
            alt={bannerBlock?.metadata?.alt?.en || 'Main Banner'}
            fill
            className="object-cover object-top rounded-xl"
            priority
          />

          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-gray-100 rounded-b-xl z-[5]" />

          {/* Floating Grid: first grid group (e.g., positions starting with '1') */}
          {firstGridGroup && (
            <div className="absolute bottom-[-170px] left-0 w-full flex justify-center z-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-[1400px] px-4">
                {firstGridGroup.blocks.map((block, blockIdx) => (
                  <div
                    key={block.id || blockIdx}
                    className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200"
                  >
                    <div className="px-4 pt-4 pb-2 font-semibold text-lg text-gray-800">
                      {block.title?.en || 'Title'}
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-4">
                      {(block.items || []).slice(0, 4).map((item, idx) => (
                        <a
                          key={idx}
                          href={item.href || '#'}
                          className="relative w-full h-[100px] rounded overflow-hidden"
                        >
                          <Image
                            src={item.image}
                            alt={item.alt || `Grid item ${idx + 1}`}
                            fill
                            className="object-cover"
                          />
                        </a>
                      ))}
                    </div>

                    <div className="px-4 pb-4">
                      <a
                        href={block.cta_link || '#'}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        See all deals
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Spacer to prevent overlap */}
        {firstGridGroup && <div className="h-[200px]" />}

        {/* Remaining grid groups rendered as sections below */}
        {remainingGridGroups.map((group) => (
          <section key={group.prefix} className="w-full flex justify-center py-8">
            <div className="w-full max-w-[1400px] px-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {group.blocks.map((block, idx) => (
                  <div
                    key={block.id || `${group.prefix}-${idx}`}
                    className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200"
                  >
                    <div className="px-4 pt-4 pb-2 font-semibold text-lg text-gray-800">
                      {block.title?.en || 'Title'}
                    </div>
                    <div className="grid grid-cols-2 gap-2 p-4">
                      {(block.items || []).slice(0, 4).map((item, itemIdx) => (
                        <a
                          key={itemIdx}
                          href={item.href || '#'}
                          className="relative w-full h-[100px] rounded overflow-hidden"
                        >
                          <Image
                            src={item.image}
                            alt={item.alt || `Grid item ${itemIdx + 1}`}
                            fill
                            className="object-cover"
                          />
                        </a>
                      ))}
                    </div>
                    <div className="px-4 pb-4">
                      <a
                        href={block.cta_link || '#'}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        See all deals
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
