import { createRef } from 'react';
import type { Svg } from 'react-native-svg';
import { CameraRegular, type IconProps } from '@fos-icons/react-native';
import { CameraFilled } from '@fos-icons/react-native/filled';

const props: IconProps = { size: 32, accessibilityLabel: 'Camera' };
const ref = createRef<Svg>();
export const icons = <>
  <CameraRegular {...props} ref={ref} />
  <CameraFilled color="#245B9E" />
  <CameraFilled color="#245B9E" modifierColor="#0F7B0F" />
</>;
