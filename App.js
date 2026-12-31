import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ScrollView, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@ibadet_v4';

export default function App() {
  const [sekme, setSekme] = useState('vakit');
  const [tarih, setTarih] = useState(new Date());
  const [hazir, setHazir] = useState(false);
  const [kayitlar, setKayitlar] = useState({});
  const [kazalar, setKazalar] = useState({ Sabah: 0, Öğle: 0, İkindi: 0, Akşam: 0, Yatsı: 0, Vitir: 0 });
  const [zikir, setZikir] = useState(0);
  const [zikirAd, setZikirAd] = useState('Sübhanallah');
  const [hedef, setHedef] = useState(33);
  const [nafile, setNafile] = useState({ Teheccüd: 0, Duha: 0, Evvabin: 0, Tesbih: 0, Teravih: 0, Hacet: 0, Şükür: 0, İstihare: 0 });
  const [oruc, setOruc] = useState({ Ramazan: 0, Kaza: 0, 'Pzt-Prş': 0, Şevval: 0, Muharrem: 0, Nafile: 0 });
  const [saatler, setSaatler] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((r) => {
      if (r) {
        const d = JSON.parse(r);
        if (d.kayitlar) setKayitlar(d.kayitlar);
        if (d.kazalar) setKazalar(d.kazalar);
        if (typeof d.zikir === 'number') setZikir(d.zikir);
        if (d.zikirAd) setZikirAd(d.zikirAd);
        if (typeof d.hedef === 'number') setHedef(d.hedef);
        if (d.nafile) setNafile(d.nafile);
        if (d.oruc) setOruc(d.oruc);
      }
      setHazir(true);
    }).catch(() => setHazir(true));
  }, []);

  useEffect(() => {
    if (hazir) {
      AsyncStorage.setItem(KEY, JSON.stringify({ kayitlar, kazalar, zikir, zikirAd, hedef, nafile, oruc })).catch(() => {});
    }
  }, [kayitlar, kazalar, zikir, zikirAd, hedef, nafile, oruc, hazir]);

  useEffect(() => {
    const g = String(tarih.getDate()).padStart(2, '0');
    const a = String(tarih.getMonth() + 1).padStart(2, '0');
    const api = 'https://aladhan.com' + g + '-' + a + '-' + tarih.getFullYear() + '?latitude=37.4336&longitude=34.1869&method=13';
    fetch(api).then((r) => r.json()).then((res) => {
      const t = res && res.data && res.data.timings;
      if (t) setSaatler({ Sabah: t.Fajr, Güneş: t.Sunrise, Öğle: t.Dhuhr, İkindi: t.Asr, Akşam: t.Maghrib, Yatsı: t.Isha });
    }).catch(() => {});
  }, [tarih]);

  const anahtar = tarih.toISOString().split('T')[0];
  const vakitler = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
  const bugun = kayitlar[anahtar] || {};
  const gunDegis = (f) => { const y = new Date(tarih); y.setDate(tarih.getDate() + f); setTarih(y); };
  const guncelle = (fn, k, f) => fn((p) => ({ ...p, [k]: Math.max(0, p[k] + f) }));

  return (
    <SafeAreaView style={s.c}>
      <View style={s.h}><Text style={s.ht}>İbadet Takip • Halkapınar</Text></View>
      <ScrollView contentContainerStyle={s.ic}>
        {sekme === 'vakit' && (
          <View>
            <View style={s.tk}>
              <TouchableOpacity style={s.ob} onPress={() => gunDegis(-1)}><Text style={s.ot}>◀ Geri</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setTarih(new Date())}><Text style={s.tt}>{tarih.toLocaleDateString('tr-TR')}</Text></TouchableOpacity>
              <TouchableOpacity style={s.ob} onPress={() => gunDegis(1)}><Text style={s.ot}>İleri ▶</Text></TouchableOpacity>
            </View>
            {saatler && <Text style={s.gt}>Güneş: {saatler.Güneş}  •  Kılınan: {vakitler.filter((v) => bugun[v]).length}/5</Text>}
            {vakitler.map((v) => (
              <TouchableOpacity key={v} style={[s.k, bugun[v] && s.ka]} onPress={() => setKayitlar({ ...kayitlar, [anahtar]: { ...bugun, [v]: !bugun[v] } })}>
                <View><Text style={s.kt}>{v} Namazı</Text><Text style={s.st}>{saatler ? saatler[v] : '...'}</Text></View>
                <Text style={s.tik}>{bugun[v] ? '✅' : '⬜'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {sekme === 'kaza' && Object.keys(kazalar).map((v) => (
          <View key={v} style={s.k}>
            <Text style={s.kt}>{v} Kazası</Text>
            <View style={s.row}>
              <TouchableOpacity style={s.eb} onPress={() => guncelle(setKazalar, v, -1)}><Text style={s.bt}>-</Text></TouchableOpacity>
              <Text style={s.dg}>{kazalar[v]}</Text>
              <TouchableOpacity style={s.ab} onPress={() => guncelle(setKazalar, v, 1)}><Text style={s.bt}>+</Text></TouchableOpacity>
            </View>
          </View>
        ))}

        {sekme === 'zikir' && (
          <View style={{ alignItems: 'center' }}>
            <View style={s.row}>
              {['Sübhanallah', 'Elhamdülillah', 'Allahu Ekber'].map((z) => (
                <TouchableOpacity key={z} style={[s.ob, zikirAd === z && s.ma]} onPress={() => { setZikirAd(z); setZikir(0); }}><Text style={s.ot}>{z}</Text></TouchableOpacity>
              ))}
            </View>
            <View style={[s.row, { marginTop: 10 }]}>
              {[33, 99, 0].map((h) => (
                <TouchableOpacity key={h} style={[s.ob, hedef === h && s.ma]} onPress={() => setHedef(h)}><Text style={s.ot}>{h === 0 ? 'Sınırsız' : 'Hedef ' + h}</Text></TouchableOpacity>
              ))}
            </View>
            <Text style={s.zr}>{zikir}</Text>
            <TouchableOpacity style={s.zb} onPress={() => { const n = zikir + 1; setZikir(n); Vibration.vibrate(hedef > 0 && n % hedef === 0 ? 350 : 25); }}>
              <Text style={s.zbt}>ÇEK (+1)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.ob} onPress={() => setZikir(0)}><Text style={s.ot}>Sıfırla</Text></TouchableOpacity>
          </View>
        )}

        {sekme === 'nafile' && Object.keys(nafile).map((ad) => (
          <View key={ad} style={s.k}>
            <Text style={s.kt}>{ad} Namazı</Text>
            <View style={s.row}>
              <TouchableOpacity style={s.eb} onPress={() => guncelle(setNafile, ad, -1)}><Text style={s.bt}>-</Text></TouchableOpacity>
              <Text style={s.dg}>{nafile[ad]}</Text>
              <TouchableOpacity style={s.ab} onPress={() => guncelle(setNafile, ad, 1)}><Text style={s.bt}>+</Text></TouchableOpacity>
            </View>
          </View>
        ))}

        {sekme === 'oruc' && Object.keys(oruc).map((t) => (
          <View key={t} style={s.k}>
            <Text style={s.kt}>{t} Orucu</Text>
            <View style={s.row}>
              <TouchableOpacity style={s.eb} onPress={() => guncelle(setOruc, t, -1)}><Text style={s.bt}>-</Text></TouchableOpacity>
              <Text style={s.dg}>{oruc[t]}</Text>
              <TouchableOpacity style={s.ab} onPress={() => guncelle(setOruc, t, 1)}><Text style={s.bt}>+</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={s.m}>
        {[['vakit', 'Vakit'], ['kaza', 'Kaza'], ['zikir', 'Zikir'], ['nafile', 'Nafile'], ['oruc', 'Oruç']].map(([id, ad]) => (
          <TouchableOpacity key={id} style={[s.mb, sekme === id && s.ma]} onPress={() => setSekme(id)}><Text style={s.ot}>{ad}</Text></TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#0F172A' }, h: { padding: 15, backgroundColor: '#1E293B', alignItems: 'center' },
  ht: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }, ic: { padding: 14 },
  tk: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1E293B', padding: 10, borderRadius: 10, marginBottom: 10 },
  ob: { backgroundColor: '#334155', padding: 8, borderRadius: 8 }, ot: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  tt: { color: '#38BDF8', fontSize: 16, fontWeight: 'bold' }, gt: { color: '#FBBF24', textAlign: 'center', marginBottom: 10, fontWeight: 'bold' },
  k: { backgroundColor: '#1E293B', padding: 15, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  ka: { backgroundColor: '#064E3B', borderColor: '#10B981', borderWidth: 1 }, kt: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  st: { color: '#94A3B8', fontSize: 13 }, tik: { fontSize: 22 }, row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eb: { backgroundColor: '#EF4444', width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  ab: { backgroundColor: '#10B981', width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  bt: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }, dg: { color: '#FFF', fontSize: 16, fontWeight: 'bold', minWidth: 35, textAlign: 'center' },
  zr: { color: '#4ADE80', fontSize: 64, fontWeight: 'bold', marginVertical: 20 },
  zb: { backgroundColor: '#10B981', width: 150, height: 150, borderRadius: 75, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  zbt: { color: '#FFF', fontSize: 20, fontWeight: 'bold' }, m: { flexDirection: 'row', backgroundColor: '#1E293B', padding: 6 },
  mb: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8 }, ma: { backgroundColor: '#10B981' },
});
