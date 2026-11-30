import { createRef } from 'react';
import type { Svg } from 'react-native-svg';
import { CameraRegular, type IconProps } from '@fos-icons/react-native';
import { CameraFilled } from '@fos-icons/react-native/filled';
import CameraDuocolor from '@fos-icons/react-native/duocolor/camera';

const props: IconProps = { size: 32, accessibilityLabel: 'Camera' };
const ref = createRef<Svg>();
export const icons = <>
  <CameraRegular {...props} ref={ref} />
  <CameraFilled color="#245B9E" />
  <CameraDuocolor primaryColor="#245B9E" secondaryColor="#5B87B7" />
</>;
