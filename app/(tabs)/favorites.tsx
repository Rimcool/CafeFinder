import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { getFavorites, removeCafe } from '../../lib/favorites';
import { useAuth } from '../../context/AuthContext';

export default function FavoritesScreen() {
  const [favs, setFavs]       = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user }              = useAuth();

  useFocusEffect(useCallback(() => {
    (async () => {
      setLoading(true);
      try { setFavs(await getFavorites()); }
      catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []));

  const remove = async (id: string) => {
    await removeCafe(id);
    setFavs(p => p.filter(f => f.id !== id));
  };

  if (!user) return (
    <View style={s.center}>
      <Text style={s.emptyIcon}>♡</Text>
      <Text style={s.emptyTitle}>Sign in to see favorites</Text>
      <TouchableOpacity style={s.btn} onPress={() => router.push('/auth/login')}>
        <Text style={s.btnText}>SIGN IN</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#A03C14" /></View>;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.headerTitle}>♥  MY FAVORITES</Text>
        <Text style={s.headerSub}>{favs.length} cafe{favs.length !== 1 ? 's' : ''} saved</Text>
      </View>
      <FlatList data={favs} keyExtractor={i => i.id} contentContainerStyle={{ padding:12, flexGrow:1 }}
        ListEmptyComponent={
          <View style={s.center}>
            <Text style={s.emptyIcon}>♡</Text>
            <Text style={s.emptyTitle}>No favorites yet</Text>
            <Text style={s.emptySub}>Heart a cafe in Explore to save it here</Text>
            <TouchableOpacity style={s.btn} onPress={() => router.push('/(tabs)/explore')}>
              <Text style={s.btnText}>EXPLORE CAFES</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => router.push(`/cafe/${item.id}`)} activeOpacity={0.85}>
            <View style={s.thumb}><Text style={s.thumbIcon}>☕</Text></View>
            <View style={s.info}>
              <Text style={s.cafeName} numberOfLines={1}>{item.name}</Text>
              <Text style={s.cafeAddr} numberOfLines={1}>{item.address}</Text>
              <Text style={s.rating}>{'★'.repeat(Math.round(item.rating??0))}  {item.rating??'N/A'}</Text>
              {item.savedAt?.toDate && (
                <Text style={s.savedAt}>Saved {item.savedAt.toDate().toLocaleDateString()}</Text>
              )}
            </View>
            <TouchableOpacity style={s.heart} onPress={() => remove(item.id)}>
              <Text style={{ fontSize:22, color:'#A03C14' }}>♥</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container:  { flex:1, backgroundColor:'#F5EBD2' },
  center:     { flex:1, backgroundColor:'#F5EBD2', alignItems:'center', justifyContent:'center', padding:24 },
  header:     { backgroundColor:'#28180C', paddingTop:54, paddingBottom:14, paddingHorizontal:16, borderBottomWidth:2, borderBottomColor:'#C88C28' },
  headerTitle:{ fontSize:20, fontWeight:'bold', color:'#FFFCF0', letterSpacing:2 },
  headerSub:  { fontSize:12, color:'#C88C28', fontStyle:'italic', marginTop:2 },
  card:       { flexDirection:'row', backgroundColor:'#FCF5E4', borderWidth:1.5, borderColor:'#C88C28', marginBottom:10, borderRadius:4, overflow:'hidden' },
  thumb:      { width:80, height:100, backgroundColor:'#EDE0C4', alignItems:'center', justifyContent:'center' },
  thumbIcon:  { fontSize:28 },
  info:       { flex:1, padding:12 },
  cafeName:   { fontSize:15, fontWeight:'bold', color:'#28180C', marginBottom:3 },
  cafeAddr:   { fontSize:12, color:'#786446', marginBottom:4 },
  rating:     { fontSize:12, color:'#B8860B', marginBottom:4 },
  savedAt:    { fontSize:11, color:'#786446', fontStyle:'italic' },
  heart:      { padding:12, justifyContent:'center' },
  emptyIcon:  { fontSize:52, color:'#C88C28', marginBottom:12 },
  emptyTitle: { fontSize:18, fontWeight:'bold', color:'#28180C', marginBottom:6 },
  emptySub:   { fontSize:13, color:'#786446', textAlign:'center', marginBottom:20 },
  btn:        { backgroundColor:'#A03C14', borderWidth:2, borderColor:'#503718', borderRadius:4, paddingHorizontal:24, paddingVertical:12 },
  btnText:    { color:'#FFFCF0', fontWeight:'bold', letterSpacing:1 },
});
