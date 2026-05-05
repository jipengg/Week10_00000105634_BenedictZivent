import * as Location from 'expo-location';
import React, {useRef, useState} from 'react';
import {Button, Dimensions, StyleSheet, Text, View} from 'react-native';
import MapView, {Marker, Region, UrlTile} from 'react-native-maps';

type Coordinates = {
  latitude: number;
  longitude: number;
}

const { height } = Dimensions.get('window');

export default function App() {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [markerCoordinate, setMarkerCoordinate] = useState<Coordinates | null>(null);
  const mapRef = useRef<MapView>(null);

  const getLocation = async (): Promise<void> => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      alert('Permission to access location was denied');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
    setLocation(coords);
    setMarkerCoordinate(coords);
  }

  const handleMapPress = (e: any) => {
    const {latitude, longitude} = e.nativeEvent.coordinate;
    setMarkerCoordinate({latitude, longitude});
  }

  const handleMarkerDragEnd = (e: any) => {
    const {latitude, longitude} = e.nativeEvent.coordinate;
    setMarkerCoordinate({latitude, longitude});
  }

  const region: Region | undefined = location ? {
    latitude: location?.latitude || 0,
    longitude: location?.longitude || 0,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  }
  : undefined;

  return (
    <View style={styles.container}>
      {!location ? ( 
        <View style={styles.center}>
          <Button title="Get Location" onPress={getLocation} />
        </View>
      ) : (
        <>
          <MapView 
            style={styles.map} 
            initialRegion={region}
            onPress={handleMapPress}
            ref={mapRef}
          >
            <UrlTile
              urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {markerCoordinate && (
              <Marker 
                coordinate={markerCoordinate} 
                title="Marker" 
                draggable
                onDragEnd={handleMarkerDragEnd}
              />
            )}
          </MapView>

          <View style={styles.info}>
            <Text style={styles.infoText}>Latitude: {markerCoordinate?.latitude.toFixed(6)}</Text>
            <Text style={styles.infoText}>Longitude: {markerCoordinate?.longitude.toFixed(6)}</Text>

            <Button title="Get Location" onPress={getLocation} />
          </View>
        </>
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center:{
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    height: height * 0.5,
    width: "100%",
  },
  info: {
    justifyContent: 'center',
    marginTop: 20,
    padding: 20,
    flex: 1,
    backgroundColor: '#f0f0f0',
  },
  infoText: {
    fontSize: 16,
    marginVertical: 8,
    color: '#333',
  },
});


