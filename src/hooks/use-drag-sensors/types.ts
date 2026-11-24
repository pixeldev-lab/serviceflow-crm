import type { MouseSensor } from '@dnd-kit/core';

export type MouseSensorPropsType = ConstructorParameters<typeof MouseSensor>[0];

export type MouseSensorActivatorsType = typeof MouseSensor.activators;
