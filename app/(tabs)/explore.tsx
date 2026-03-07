import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Image, RefreshControl } from 'react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { fetchNearbyCafes, searchCafesByLocation, getPhotoUrl } from '../../lib/places';
import { saveCafe, removeCafe, isFavorited } from '../../lib/favorites';
import { getCafeRecommendation } from '../../lib/ai';

export default function ExploreScreen() {
  const [cafes, setCafes]         = useState<any[]>([]);
  const [filtered, setFiltered]   = useState<any[]>([]);
  const [search, setSearch]       = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [filter, setFilter]       = useState<'all' | 'open' | 'top'>('all');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult]   = useState<string | null>(null);
  const [showAI, setShowAI]       = useState(false);
  const [preference, setPref]     = useState('');

  const loadCafes = async (lat?: number, lng?: number) => {
    try {
      setError(null);
      let results: any[];
      if (lat && lng) {
        results = await fetchNearbyCafes(lat, lng);
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') { setError('Location permission denied.'); return; }
        const loc = await Location.getCurrentPositionAsync({});
        results   = await fetchNearbyCafes(loc.coords.latitude, loc.coords.longitude);
      }
      setCafes(results);
      const favSet = new Set<string>();
      for (const c of results) { if (await isFavorited(c.place_id)) favSet.add(c.place_id); }
      setFavorites(favSet);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { loadCafes(); }, []);

  useEffect(() => {
    let r = [...cafes];
    if (search.trim()) r = r.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.vicinity?.toLowerCase().includes(search.toLowerCase()));
    if (filter === 'open') r = r.filter(c => c.opening_hours?.open_now);
    if (filter === 'top')  r = r.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    setFiltered(r);
  }, [search, filter, cafes]);

  const searchByCity = async () => {
    if (!citySearch.trim()) return;
    setLoading(true);
    try {
      const results = await searchCafesByLocation(citySearch);
      setCafes(results);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const toggleFav = async (cafe: any) => {
    try {
      if (favorites.has(cafe.place_id)) {
        await removeCafe(cafe.place_id);
        setFavorites(p => { const s = new Set(p); s.delete(cafe.place_id); return s; });
      } else {
        await saveCafe(cafe);
        setFavorites(p => new Set(p).add(cafe.place_id));
      }
    } catch (e) { console.error(e); }
  };

  const getAI = async () => {
    setAiLoading(true); setAiResult(null); setShowAI(true);
    try {
      const favNames  = Array.from(favorites) as string[];
      const cafeNames = cafes.map(c => c.name);
      const result    = await getCafeRecommendation(favNames, cafeNames, preference);
      setAiResult(result);
    } catch (e: any) { setAiResult(`⚠ ${e.message}`); }
    finally { setAiLoading(false); }
  };

  if (loading) return (
    <View style={s.center}>
      <ActivityIndicator size="large" color="#A03C14" />
      <Text style={s.loadingText}>Finding cafes...</Text>
    </View>
  );

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>EXPLORE CAFES</Text>
        <Text style={s.headerSub}>{filtered.length} cafes found</Text>
      </View>

      {/* City Search */}
      <View style={s.cityRow}>
        <TextInput style={[s.input, { flex:1 }]} placeholder="Search by city e.g. Lahore"
          placeholderTextColor="#786446" value={citySearch} onChangeText={setCitySearch} />
        <TouchableOpacity style={s.cityBtn} onPress={searchByCity}>
          <Text style={s.cityBtnText}>GO</Text>
        </TouchableOpacity>
      </View>

      {/* Name Search */}
      <View style={{ paddingHorizontal:12, paddingBottom:6 }}>
        <TextInput style={s.input} placeholder="Search cafe name..." placeholderTextColor="#786446"
          value={search} onChangeText={setSearch} />
      </View>

      {/* Filters */}
      <View style={s.filterRow}>
        {(['all','open','top'] as const).map(f => (
          <TouchableOpacity key={f} style={[s.chip, filter===f && s.chipActive]} onPress={() => setFilter(f)}>
            <Text style={[s.chipText, filter===f && s.chipTextActive]}>
              {f==='all' ? 'ALL' : f==='open' ? 'OPEN NOW' : 'TOP RATED'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* AI Button */}
      <TouchableOpacity style={s.aiBtn} onPress={getAI}>
        <Text style={s.aiBtnText}>✦ AI RECOMMEND A CAFE</Text>
      </TouchableOpacity>

      {/* Error */}
      {error ? <Text style={s.errorText}>⚠ {error}</Text> : null}

      {/* List */}
      <FlatList data={filtered} keyExtractor={i => i.place_id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadCafes(); }} tintColor="#A03C14" />}
        ListEmptyComponent={<Text style={s.emptyText}>No cafes found</Text>}
        renderItem={({ item }) => {
          const photoUrl = item.photos?.[0] ? getPhotoUrl(item.photos[0].photo_reference, 200) : null;
          const isFav    = favorites.has(item.place_id);
          return (
            <TouchableOpacity style={s.card} onPress={() => router.push(`/cafe/${item.place_id}`)} activeOpacity={0.85}>
              <View style={s.thumb}>
                {photoUrl ? <Image source={{ uri: photoUrl }} style={s.thumbImg} /> : <Text style={s.thumbIcon}>☕</Text>}
              </View>
              <View style={s.info}>
                <Text style={s.cafeName} numberOfLines={1}>{item.name}</Text>
                <Text style={s.cafeAddr} numberOfLines={1}>{item.vicinity}</Text>
                <Text style={s.rating}>{'★'.repeat(Math.round(item.rating??0))}  {item.rating??'N/A'}</Text>
                <View style={[s.badge, item.opening_hours?.open_now ? s.badgeOpen : s.badgeClosed]}>
                  <Text style={s.badgeText}>{item.opening_hours?.open_now ? 'OPEN' : 'CLOSED'}</Text>
                </View>
              </View>
              <TouchableOpacity style={s.heart} onPress={() => toggleFav(item)}>
                <Text style={{ fontSize:22, color: isFav ? '#A03C14' : '#786446' }}>{isFav ? '♥' : '♡'}</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />

      {/* AI Modal */}
      {showAI && (
        <View style={s.overlay}>
          <View style={s.modal}>
            <Text style={s.modalTitle}>✦ AI Cafe Recommendation</Text>
            <View style={s.divider} />
            <TextInput style={s.input} placeholder="Your preference e.g. quiet, wifi, outdoor..."
              placeholderTextColor="#786446" value={preference} onChangeText={setPref} />
            {aiLoading
              ? <View style={{ alignItems:'center', padding:20 }}>
                  <ActivityIndicator size="large" color="#A03C14" />
                  <Text style={s.loadingText}>AI is thinking...</Text>
                </View>
              : aiResult
              ? <Text style={s.aiResult}>{aiResult}</Text>
              : null
            }
            <View style={{ flexDirection:'row', gap:10, marginTop:12 }}>
              <TouchableOpacity style={[s.modalBtn, { backgroundColor:'#F5EBD2', borderColor:'#503718' }]} onPress={() => setShowAI(false)}>
                <Text style={{ color:'#28180C', fontWeight:'bold', letterSpacing:1 }}>CLOSE</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.modalBtn, { backgroundColor:'#A03C14', borderColor:'#503718' }]} onPress={getAI}>
                <Text style={{ color:'#FFFCF0', fontWeight:'bold', letterSpacing:1 }}>ASK AGAIN</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex:1, backgroundColor:'#F5EBD2' },
  center:      { flex:1, backgroundColor:'#F5EBD2', alignItems:'center', justifyContent:'center' },
  header:      { backgroundColor:'#28180C', paddingTop:54
  },
  sortButtonText: {
    ...Typography.labelSmall,
    color: Colors.espresso,
  },
  sortButtonTextActive: {
    color: Colors.parchment,
  },
  list: {
    flex: 1,
  },
  cafeCard: {
    ...Components.card,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cafeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cafeName: {
    ...Typography.displaySmall,
    flex: 1,
    color: Colors.espresso,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cafeRating: {
    ...Typography.displaySmall,
    color: Colors.badgeGreen,
    fontWeight: 'bold' as const,
  },
  reviewCount: {
    ...Typography.labelSmall,
    color: Colors.taupe,
  },
  cafeAddress: {
    ...Typography.bodyMedium,
    color: Colors.taupe,
    marginBottom: Spacing.sm,
  },
  cafeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    ...Typography.labelSmall,
    fontWeight: 'bold' as const,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    backgroundColor: Colors.parchment,
  },
  openText: {
    color: Colors.badgeGreen,
    borderColor: Colors.badgeGreen,
    borderWidth: 1,
  },
  closedText: {
    color: Colors.badgeRed,
    borderColor: Colors.badgeRed,
    borderWidth: 1,
  },
  mapButton: {
    backgroundColor: Colors.espresso,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 16,
  },
  mapButtonText: {
    ...Typography.labelSmall,
    color: Colors.parchment,
    fontWeight: 'bold' as const,
  },
  loadingText: {
    ...Typography.bodyLarge,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  emptyText: {
    ...Typography.bodyMedium,
    color: Colors.taupe,
    textAlign: 'center',
  },
});
