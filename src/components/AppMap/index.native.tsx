import React from 'react';
import MapView from 'react-native-maps';
import { AppMapProps } from './types';

export const AppMap: React.FC<AppMapProps> = (props) => {
    return <MapView {...props} />;
};
