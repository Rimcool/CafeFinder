import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { fetchNearbyCafes } from '../../lib/places';

export default function MapScreen() {
  const [location, setLocation] = useState<any>(null);
  const [cafes, setCafes]       = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') { setError('Location permission denied.'); setLoading(false); return; }
        const loc     = await Location.getCurrentPositionAsync({});
        setLocation(loc.coords);
        const results = await fetchNearbyCafes(loc.coords.latitude, loc.coords.longitude);
        setCafes(results);
      } catch (e: any) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#A03C14" />
      <Text style={styles.loadingText}>Loading map...</Text>
    </View>
  );

  if (error) return (
    <View style={styles.center}>
      <Text style={styles.errorText}>⚠ {error}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>☕  CAFE MAP</Text>
        <Text style={styles.headerSub}>{cafes.length} cafes nearby</Text>
      </View>
      <MapView style={styles.map} showsUserLocation showsMyLocationButton
        initialRegion={{ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}>
        {cafes.map(cafe => (
          <Marker key={cafe.place_id} pinColor="#A03C14"
            coordinate={{ latitude: cafe.geometry.location.lat, longitude: cafe.geometry.location.lng }}>
            <Callout onPress={() => router.push(`/cafe/${cafe.place_id}`)}>
              <View style={styles.callout}>
                <Text style={styles.calloutName}>{cafe.name}</Text>
                <Text style={styles.calloutAddr}>{cafe.vicinity}</Text>
                <Text style={{ color: cafe.opening_hours?.open_now ? '#326E32' : '#8B3214', fontSize:11, fontWeight:'bold' }}>
                  {cafe.opening_hours?.open_now ? '● Open' : '● Closed'}
                </Text>
                <Text style={styles.calloutTap}>Tap for details →</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex:1 },
  center:      { flex:1, backgroundColor:'#F5EBD2', alignItems:'center', justifyContent:'center' },
  header:      { backgroundColor:'#28180C', paddingTop:54, paddingBottom:14, paddingHorizontal:16, borderBottomWidth:2, borderBottomColor:'#C88C28' },
  headerTitle: { fontSize:20, fontWeight:'bold', color:'#FFFCF0', letterSpacing:2 },
  headerSub:   { fontSize:12, color:'#C88C28', fontStyle:'italic', marginTop:2 },
  map:         { flex:1 },
  callout:     { width:200, padding:10 },
  calloutName: { fontSize:14, fontWeight:'bold', color:'#28180C', marginBottom:3 },
  calloutAddr: { fontSize:11, color:'#786446', marginBottom:4 },
  calloutTap:  { fontSize:11, color:'#A03C14', fontStyle:'italic', marginTop:4 },
  loadingText: { marginTop:12, color:'#786446', fontStyle:'italic' },
  errorText:   { color:'#A03C14', fontSize:15, textAlign:'center', padding:24 },
});