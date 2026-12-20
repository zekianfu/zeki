import type { StaticImageData } from 'next/image';
import lensA from '@/assets/work/lens-1280.avif'; import lensA9 from '@/assets/work/lens-960.avif'; import lensW from '@/assets/work/lens-1280.webp';
import lensPA from '@/assets/work/lens-phone-585.avif'; import lensPA3 from '@/assets/work/lens-phone-380.avif'; import lensPW from '@/assets/work/lens-phone-585.webp';
import furtuA from '@/assets/work/furtu-1280.avif'; import furtuA9 from '@/assets/work/furtu-960.avif'; import furtuW from '@/assets/work/furtu-1280.webp';
import furtuPA from '@/assets/work/furtu-phone-585.avif'; import furtuPA3 from '@/assets/work/furtu-phone-380.avif'; import furtuPW from '@/assets/work/furtu-phone-585.webp';
import noreyA from '@/assets/work/norey-1280.avif'; import noreyA9 from '@/assets/work/norey-960.avif'; import noreyW from '@/assets/work/norey-1280.webp';
import noreyPA from '@/assets/work/norey-phone-585.avif'; import noreyPA3 from '@/assets/work/norey-phone-380.avif'; import noreyPW from '@/assets/work/norey-phone-585.webp';

export type Shot = { avif: [StaticImageData, number][]; webp: StaticImageData };      // each small file with its width, because the build tool cannot read it from an AVIF yet
export type Project = { id: string; name: string; ink: string; what: string; more: string; link: string; linkText: string; wide: Shot; phone: Shot };

export const projects: Project[] = [
  { id: 'lens', name: 'LENS', ink: '#ffffff', what: 'Ethiopian coffee, told in 3D.',
    more: 'The bags and beans turn as you scroll. Behind the website are an admin panel and a Telegram mini app.',
    link: 'https://lenscofe.com', linkText: 'Visit lenscofe.com', wide: { avif: [[lensA9, 960], [lensA, 1280]], webp: lensW }, phone: { avif: [[lensPA3, 380], [lensPA, 585]], webp: lensPW } },
  { id: 'furtu', name: 'Furtu', ink: '#fbf6ea', what: 'Green coffee, sold to roasters abroad.',
    more: 'A website with a 3D coffee sack, where buyers ask for samples, and an admin panel for the team.',
    link: 'https://furtu.org', linkText: 'Visit furtu.org', wide: { avif: [[furtuA9, 960], [furtuA, 1280]], webp: furtuW }, phone: { avif: [[furtuPA3, 380], [furtuPA, 585]], webp: furtuPW } },
  { id: 'norey', name: 'Norey', ink: '#2a2927', what: 'A podcast recorded at your wedding.',
    more: 'Couples compare three packages and check their date. The requests arrive in an admin panel.',
    link: 'https://norey.app.aletcloud.com', linkText: 'Visit the website', wide: { avif: [[noreyA9, 960], [noreyA, 1280]], webp: noreyW }, phone: { avif: [[noreyPA3, 380], [noreyPA, 585]], webp: noreyPW } },
];
