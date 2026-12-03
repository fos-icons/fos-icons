import { BinocularsRegular, type FosIcon } from '@fos-icons/solid';
import { SaxophoneFilled } from '@fos-icons/solid/filled';
import TelescopeRegular from '@fos-icons/solid/regular/telescope';

const Icon: FosIcon = BinocularsRegular;

export const examples = (
  <>
    <Icon size={20} strokeWidth={1.5} title="Explore" ref={node => node.getBBox()} />
    <SaxophoneFilled aria-label="Music" data-test="music" />
    <TelescopeRegular primaryColor="#245B9E" style={{ display: 'block' }} />
  </>
);
