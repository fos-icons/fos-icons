<script lang="ts">
  import { CameraRegular, CameraFilled, type IconProps, type FosIcon } from '@fos-icons/svelte';
  import { CameraFilled as CameraFilledByStyle } from '@fos-icons/svelte/filled';
  import { Camera as ShortCamera, Map as MapIcon } from '@fos-icons/svelte';
  import { Camera as ShortFilled } from '@fos-icons/svelte/filled';
  import Camera from '@fos-icons/svelte/regular/camera';

  const props: IconProps = { size: '2em', strokeWidth: 2, 'aria-label': 'Camera' };
  const Icon: FosIcon = Camera;
  // @ts-expect-error Size must be a number or string.
  const invalidSize: IconProps = { size: true };
  // @ts-expect-error Event handlers must be functions.
  const invalidHandler: IconProps = { onclick: 'not a handler' };
  void invalidSize;
  void invalidHandler;
  let clicks = $state(0);
</script>

<CameraRegular {...props} onclick={() => clicks++} />
<CameraFilledByStyle primaryColor="#245B9E" secondaryColor="#5B87B7" title="Camera" />
<CameraFilled width={32} height={32} style="color: red" />
<Camera titleId="camera-title" title="Take a photo" />
<Icon size={24} />
<ShortCamera size={24} />
<ShortFilled title="Camera" />
<MapIcon />
<span>{clicks}</span>
