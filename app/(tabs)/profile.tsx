import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { logOut, updateDisplayName } from '../../lib/auth';
import { getFavorites } from '../../lib/favorites';

export default function ProfileScreen() {
  const { user }                    = useAuth();
  const [favCount, setFavCount]     = useState(0);
  const [editName, setEditName]     = useState(false);
  const [name, setName]             = useState(user?.displayName ?? '');
  const [saving, setSaving]         = useState(false);

  useEffect(() => {
    getFavorites().then(f => setFavCount(f.length)).catch(console.error);
  }, []);

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        await logOut();
        router.replace('/auth/login');
      }},
    ]);
  };

  const saveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try { await updateDisplayName(name.trim()); setEditName(false); }
    catch (e) { Alert.alert('Error', 'Failed to update name'); }
    finally { setSaving(false); }
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>MY PROFILE</Text>
      </View>

      <View style={s.content}>
        {/* Avatar */}
        <View style={s.avatar}>
          <Text style={s.avatarText}>
            {user?.displayName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? '☕'}
          </Text>
        </View>

        {/* Name */}
        {editName ? (
          <View style={s.editRow}>
            <TextInput style={[s.input, { flex:1 }]} value={name} onChangeText={setName}
              placeholder="Display name" placeholderTextColor="#786446" autoFocus />
            <TouchableOpacity style={s.saveBtn} onPress={saveName} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFFCF0" size="small" /> : <Text style={s.saveBtnText}>SAVE</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => setEditName(true)}>
            <Text style={s.displayName}>{user?.displayName ?? 'Tap to set name'} ✎</Text>
          </TouchableOpacity>
        )}

        <Text style={s.email}>{user?.email}</Text>

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={s.stat}>
            <Text style={s.statNum}>{favCount}</Text>
            <Text style={s.statLabel}>Favorites</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.stat}>
            <Text style={s.statNum}>
              {user?.metadata?.creationTime
                ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { month:'short', year:'numeric' })
                : '—'}
            </Text>
            <Text style={s.statLabel}>Member Since</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* Menu items */}
        {[{ label:'♥  My Favorites',    onPress: () => router.push('/(tabs)/favorites') },
          { label:'⌖  Explore Cafes',   onPress: () => router.push('/(tabs)/explore')  },
          { label:'☕  View Map',        onPress: () => router.push('/(tabs)')           },
        ].map(item => (
          <TouchableOpacity key={item.label} style={s.menuItem} onPress={item.onPress}>
            <Text style={s.menuLabel}>{item.label}</Text>
            <Text style={s.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}

        <View style={s.divider} />

        {/* Sign out */}
        <TouchableOpacity style={s.signOutBtn} onPress={handleLogout}>
          <Text style={s.signOutText}>SIGN OUT</Text>
        </TouchableOpacity>

        <Text style={s.footer}>"Good design, like good coffee,{'\n'}is best experienced slowly."</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex:1, backgroundColor:'#F5EBD2' },
  header:      { backgroundColor:'#28180C', paddingTop:54, paddingBottom:14, paddingHorizontal:16, borderBottomWidth:2, borderBottomColor:'#C88C28' },
  headerTitle: { fontSize:20, fontWeight:'bold', color:'#FFFCF0', letterSpacing:2 },
  content:     { padding:24, alignItems:'center' },
  avatar:      { width:100, height:100, borderRadius:50, backgroundColor:'#28180C', borderWidth:3, borderColor:'#C88C28', alignItems:'center', justifyContent:'center', marginBottom:14 },
  avatarText:  { fontSize:40, color:'#C88C28', fontWeight:'bold' },
  displayName: { fontSize:20, fontWeight:'bold', color:'#28180C', marginBottom:4 },
  email:       { fontSize:13, color:'#786446', marginBottom:20, fontStyle:'italic' },
  editRow:     { flexDirection:'row', gap:8, marginBottom:8, width:'100%' },
  input:       { backgroundColor:'#FFFCF0', borderWidth:2, borderColor:'#503718', borderRadius:4, padding:12, fontSize:14, color:'#28180C' },
  saveBtn:     { backgroundColor:'#A03C14', borderWidth:2, borderColor:'#503718', borderRadius:4, paddingHorizontal:16, justifyContent:'center' },
  saveBtnText: { color:'#FFFCF0', fontWeight:'bold', letterSpacing:1 },
  statsRow:    { flexDirection:'row', alignItems:'center', backgroundColor:'#FCF5E4', borderWidth:2, borderColor:'#C88C28', borderRadius:4, padding:16, width:'100%', marginBottom:20 },
  stat:        { flex:1, alignItems:'center' },
  statNum:     { fontSize:22, fontWeight:'bold', color:'#A03C14', marginBottom:4 },
  statLabel:   { fontSize:12, color:'#786446', fontStyle:'italic' },
  statDivider: { width:1, height:40, backgroundColor:'#C88C28' },
  divider:     { height:1, backgroundColor:'#C88C28', width:'100%', marginVertical:16, opacity:0.5 },
  menuItem:    { flexDirection:'row', justifyContent:'space-between', alignItems:'center', backgroundColor:'#FCF5E4', borderWidth:1.5, borderColor:'#C88C28', borderRadius:4, padding:16, width:'100%', marginBottom:10 },
  menuLabel:   { fontSize:15, color:'#28180C', fontWeight:'bold' },
  menuArrow:   { fontSize:20, color:'#C88C28' },
  signOutBtn:  { backgroundColor:'#8B3214', borderWidth:2, borderColor:'#503718', borderRadius:4, padding:16, width:'100%', alignItems:'center', marginTop:4 },
  signOutText: { color:'#FFFCF0', fontWeight:'bold', fontSize:15, letterSpacing:1 },
  footer:      { marginTop:32, fontSize:12, color:'#786446', fontStyle:'italic', textAlign:'center', lineHeight:20 },
});
