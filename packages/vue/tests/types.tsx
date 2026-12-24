import { defineComponent, h, ref } from 'vue';
import { CameraRegular, type FosIcon, type IconProps } from '@fos-icons/vue';
import Camera from '@fos-icons/vue/regular/camera';
import { CameraFilled } from '@fos-icons/vue/filled';
import { Camera as ShortCamera, Infinity as InfinityIcon, Map as MapIcon } from '@fos-icons/vue';
import { Camera as ShortFilled } from '@fos-icons/vue/filled';
import SlashDivider, { SlashDividerRegular } from '@fos-icons/vue/regular/slash-divider';
export const legacySlash: typeof SlashDividerRegular = SlashDivider;
export const shortRegular: typeof CameraRegular = ShortCamera;
export const shortFilled: typeof CameraFilled = ShortFilled;
export const globalNames = [h(InfinityIcon), h(MapIcon, { size: 16 })];

const props: IconProps = {
  size: '1em',
  primaryColor: 'red',
  secondaryColor: 'blue',
  modifierColor: 'green',
  style: { '--fos-primary': 'purple', opacity: 0.8 },
};
const icon = ref<InstanceType<typeof CameraRegular>>();
const component: FosIcon = Camera;

export const Examples = defineComponent(() => () => <>
  <CameraRegular {...props} ref={icon} title="Take photo" class="icon" onClick={(event: MouseEvent) => event.preventDefault()} />
  <CameraFilled size={32} aria-label="Camera" />
  <Camera width={40} height={40} stroke-width="2" />
</>);
export const rendered = h(CameraRegular, { size: 24, color: 'currentColor', titleId: 'camera' });
export { component };

// @ts-expect-error Size must be a number or CSS length.
export const invalidSize = <Camera size={{ width: 24 }} />;
// @ts-expect-error Titles must be strings.
export const invalidTitle = <Camera title={42} />;
// @ts-expect-error Unknown icon-specific props are not accepted.
export const invalidProp = <Camera unexpectedProp />;
