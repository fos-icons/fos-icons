import { BinocularsRegular, type FosIcon } from '@fos-icons/solid';
import { SaxophoneFilled } from '@fos-icons/solid/filled';
import { Binoculars as ShortBinoculars, Map as MapIcon } from '@fos-icons/solid';
import { Saxophone as ShortFilled } from '@fos-icons/solid/filled';
import TelescopeRegular from '@fos-icons/solid/regular/telescope';

const Icon: FosIcon = BinocularsRegular;
export const shortRegular: typeof BinocularsRegular = ShortBinoculars;
export const shortFilled: typeof SaxophoneFilled = ShortFilled;

export const examples = (
  <>
    <Icon size={20} strokeWidth={1.5} title="Explore" ref={node => node.getBBox()} />
    <MapIcon size={16} />
    <SaxophoneFilled aria-label="Music" data-test="music" />
    <TelescopeRegular primaryColor="#245B9E" style={{ display: 'block' }} />
  </>
);
