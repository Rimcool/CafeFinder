import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Linking, Share } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { fetchPlaceDetails, getPhotoUrl } from '../../lib/places';
import { saveCafe, removeCafe, isFavorited } from '../../lib/favorites';

export default function CafeDetailScreen() {
  const { id }              = useLocalSearchParams<{ id: string }>();
  const [cafe, setCafe]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav]   = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const [details, fav] = await Promise.all([fetchPlaceDetails(id), isFavorited(id)]);
        setCafe(details); setIsFav(fav);
      } catch (e: any) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const toggleFav = async () => {
    if (!cafe) return;
    try {
      if (isFav) { await removeCafe(id); setIsFav(false); }
      else        { await saveCafe({ ...cafe, place_id: id, vicinity: cafe.formatted_address }); setIsFav(true); }
    } catch (e) { console.error(e); }
  };

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color="#A03C14" /></View>;
  if (error)   return (
    <View style={s.center}>
      <Text style={{ color:'#A03C14', marginBottom:16 }}>⚠ {error}</Text>
      <TouchableOpacity onPress={() => router.back()}><Text style={{ color:'#A03C14', textDecorationLine:'underline' }}>← Go Back</Text></TouchableOpacity>
    </View>
  );

  const photos  = cafe?.photos ?? [];
  const photoUrl = photos.length > 0 ? getPhotoUrl(photos[photoIdx].photo_reference, 800) : null;
  const isOpen  = cafe?.opening_hours?.open_now;
  const hours   = cafe?.opening_hours?.weekday_text ?? [];
  const reviews = cafe?.reviews?.slice(0, 3) ?? [];

  return (
    <ScrollView style={s.container} bounces={false}>
      {/* Photo carousel */}
      <View style={s.photoWrap}>
        {photoUrl
          ? <Image source={{ uri: photoUrl }} style={s.photo} />
          : <View style={[s.photo, s.photoPlaceholder]}><Text style={{ fontSize:64 }}>☕</Text></View>
        }
        {/* Photo dots */}
        {photos.length > 1 && (
          <View style={s.dotsRow}>
            {photos.slice(0,5).map((_: any, i: number) => (
              <TouchableOpacity key={i} onPress={() => setPhotoIdx(i)}>
                <View style={[s.dot, i === photoIdx && s.dotActive]} />
              </TouchableOpacity>
            ))}
          </View>
        )}
        {/* Back + fav buttons */}
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Text style={{ color:'#FFFCF0', fontSize:18, fontWeight:'bold' }}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.favBtn} onPress={toggleFav}>
          <Text style={{ fontSize:22, color: isFav ? '#A03C14' : '#FFFCF0' }}>{isFav ? '♥' : '♡'}</Text>
        </TouchableOpacity>
      </View>

      <View style={s.content}>
        <Text style={s.name}>{cafe.name}</Text>

        {/* Rating */}
        <Text style={s.rating}>
          {'★'.repeat(Math.round(cafe.rating??0))}{'☆'.repeat(5-Math.round(cafe.rating??0))}
          {'  '}{cafe.rating??'N/A'}
          {cafe.user_ratings_total ? `  (${cafe.user_ratings_total} reviews)` : ''}
        </Text>

        {/* Open badge */}
        <View style={[s.badge, isOpen ? s.badgeOpen : s.badgeClosed]}>
          <Text style={s.badgeText}>{isOpen ? 'OPEN NOW' : 'CLOSED'}</Text>
        </View>

        <View style={s.divider} />

        {/* Details */}
        {[['⌖', cafe.formatted_address], ['☎', cafe.formatted_phone_number], ['🌐', cafe.website]].filter(([,v]) => v).map(([icon, val]) => (
          <View key={String(val)} style={s.detailRow}>
            <Text style={s.detailIcon}>{icon}</Text>
            <Text style={s.detailText} numberOfLines={2}>{val}</Text>
          </View>
        ))}

        {/* Hours */}
        {hours.length > 0 && (
          <>
            <Text style={s.sectionTitle}>Opening Hours</Text>
            {hours.map((h: string) => <Text key={h} style={s.hoursLine}>{h}</Text>)}
          </>
        )}

        {/* Reviews */}
        {reviews.length > 0 && (
          <>
            <View style={s.divider} />
            <Text style={s.sectionTitle}>Recent Reviews</Text>
            {reviews.map((r: any, i: number) => (
              <View key={i} style={s.reviewCard}>
                <Text style={s.reviewAuthor}>{r.author_name}</Text>
                <Text style={s.reviewRating}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</Text>
                <Text style={s.reviewText} numberOfLines={3}>{r.text}</Text>
              </View>
            ))}
          </>
        )}

        <View style={s.divider} />

        {/* Actions */}
        <TouchableOpacity style={s.btnPrimary} onPress={() => {
          const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cafe.formatted_address ?? cafe.name)}`;
          Linking.openURL(url);
        }}>
          <Text style={s.btnPrimaryText}>▶  GET DIRECTIONS</Text>
        </TouchableOpacity>

        {cafe.formatted_phone_number && (
          <TouchableOpacity style={s.btnSecondary} onPress={() => Linking.openURL(`tel:${cafe.formatted_phone_number}`)}>
            <Text style={s.btnSecondaryText}>☎  CALL CAFE</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={s.btnSecondary} onPress={() =>
          Share.share({ message: `Check out ${cafe.name} — ${cafe.formatted_address}` })
        }>
          <Text style={s.btnSecondaryText}>⊹  SHARE</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container:      { flex:1, backgroundColor:'#F5EBD2' },
  center:         { flex:1, backgroundColor:'#F5EBD2', alignItems:'center', justifyContent:'center' },
  photoWrap:      { position:'relative' },
  photo:          { width:'100%', height:280, resizeMode:'cover' },
  photoPlaceholder:{ backgroundColor:'#EDE0C4', alignItems:'center', justifyContent:'center' },
  dotsRow:        { position:'absolute', bottom:12, alignSelf:'center', flexDirection:'row', gap:6 },
  dot:            { width:8, height:8, borderRadius:4, backgroundColor:'rgba(255,255,255,0.5)' },
  dotActive:      { backgroundColor:'#FFFCF0', width:12 },
  backBtn:        { position:'absolute', top:48, left:16, backgroundColor:'#28180C', width:40, height:40, borderRadius:4, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'#C88C28' },
  favBtn:         { position:'absolute', top:48, right:16, backgroundColor:'#28180C', width:40, height:40, borderRadius:4, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'#C88C28' },
  content:        { padding:20 },
  name:           { fontSize:26, fontWeight:'bold', color:'#28180C', marginBottom:8 },
  rating:         { fontSize:14, color:'#B8860B', marginBottom:10 },
  badge:          { alignSelf:'flex-start', paddingHorizontal:10, paddingVertical:4, borderRadius:3, marginBottom:4 },
  badgeOpen:      { backgroundColor:'#326E32' },
  badgeClosed:    { backgroundColor:'#8B3214' },
  badgeText:      { fontSize:11, fontWeight:'bold', color:'#FFFCF0', letterSpacing:1 },
  divider:        { height:1, backgroundColor:'#C88C28', marginVertical:16, opacity:0.5 },
  detailRow:      { flexDirection:'row', alignItems:'flex-start', marginBottom:12 },
  detailIcon:     { fontSize:16, width:28, color:'#A03C14' },
  detailText:     { flex:1, fontSize:14, color:'#28180C', lineHeight:20 },
  sectionTitle:   { fontSize:16, fontWeight:'bold', color:'#28180C', marginBottom:10, marginTop:4 },
  hoursLine:      { fontSize:13, color:'#786446', marginBottom:4 },
  reviewCard:     { backgroundColor:'#FCF5E4', borderWidth:1.5, borderColor:'#C88C28', borderRadius:4, padding:14, marginBottom:10 },
  reviewAuthor:   { fontSize:13, fontWeight:'bold', color:'#28180C', marginBottom:2 },
  reviewRating:   { fontSize:12, color:'#B8860B', marginBottom:4 },
  reviewText:     { fontSize:13, color:'#786446', lineHeight:18 },
  btnPrimary:     { backgroundColor:'#A03C14', borderWidth:2, borderColor:'#503718', borderRadius:4, padding:16, alignItems:'center', marginBottom:10 },
  btnPrimaryText: { color:'#FFFCF0', fontWeight:'bold', fontSize:15, letterSpacing:1 },
  btnSecondary:   { backgroundColor:'#F5EBD2', borderWidth:2, borderColor:'#503718', borderRadius:4, padding:16, alignItems:'center', marginBottom:10 },
  btnSecondaryText:{ color:'#28180C', fontWeight:'bold', fontSize:15, letterSpacing:1 },
});