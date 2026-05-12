import React from 'react';
import { Ionicons } from '@expo/vector-icons';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

interface IconProps {
  name: IoniconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 20, color = '#fff' }: IconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
