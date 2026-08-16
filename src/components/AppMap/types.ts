import { StyleProp, ViewStyle } from 'react-native';

export interface Region {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
}

export interface AppMapProps {
    style?: StyleProp<ViewStyle> | any;
    region: Region;
    showsUserLocation?: boolean;
}
