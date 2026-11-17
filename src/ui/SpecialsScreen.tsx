import { memo, useMemo } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { specialCatalog } from '../specials/runtime.ts';
import { loaders } from '../specials/generated/index.ts';
import { isSpecialUnlocked, type SpecialProgress } from '../specials/progress.ts';
import type { MaskEntry } from '../specials/catalog.ts';
import { boardThumbnail } from './boardThumbnail.ts';
import { palette } from './theme';

type SpecialListItem = MaskEntry | { id: 'coming-soon'; isComingSoon: true };

const Card = memo(function Card({entry, width, state, onOpen, theme}: {
  entry: MaskEntry; width: number; state: SpecialProgress; onOpen(number: number): void; theme: typeof palette.classic;
}) {
  const available = isSpecialUnlocked(state,entry.number);
  const completed = entry.number <= state.completedThrough;
  const xml = useMemo(() => boardThumbnail(loaders[entry.id](), theme.arrowDefault), [entry.id,theme.arrowDefault]);
  const label = completed ? 'Completed' : available ? 'Available' : 'Locked';
  return <Pressable disabled={!available} onPress={()=>onOpen(entry.number)} accessibilityRole="button"
    accessibilityLabel={`Special ${entry.number}, ${entry.name}, ${label}`} accessibilityState={{disabled:!available}}
    style={{width, height:228, padding:12, margin:6, borderRadius:18, backgroundColor:theme.card, borderColor:theme.border,borderWidth:1}}>
    <Text style={{color:theme.textSecondary}}>Special {entry.number}</Text>
    <SvgXml xml={xml} width="100%" height={140}/>
    <Text style={{color:theme.textPrimary, fontWeight:'700'}}>{entry.name}</Text>
    <Text style={{color:available ? theme.accent : theme.textSecondary}}>{label}</Text>
  </Pressable>;
});

const ComingSoonCard = memo(function ComingSoonCard({width, theme}: {
  width: number; theme: typeof palette.classic;
}) {
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel="Special levels coming soon"
      style={{
        width,
        height: 228,
        padding: 14,
        margin: 6,
        borderRadius: 18,
        backgroundColor: theme.card,
        borderColor: theme.accent,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: theme.accent + '22',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: theme.accent + '44',
          marginBottom: 2,
        }}
      >
        <Text style={{ fontSize: 24 }}>✨</Text>
      </View>
      <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: '700', textAlign: 'center' }}>
        Coming Soon
      </Text>
      <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: 'center', paddingHorizontal: 6 }}>
        More Special Shapes Under Way!
      </Text>
      <View
        style={{
          marginTop: 4,
          paddingHorizontal: 12,
          paddingVertical: 3,
          borderRadius: 8,
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
        }}
      >
        <Text style={{ color: theme.accent, fontSize: 11, fontWeight: '700' }}>
          Levels 101+
        </Text>
      </View>
    </View>
  );
});

export function SpecialsScreen({state,onOpen,onBack,theme}: {
  state: SpecialProgress; onOpen(number:number):void; onBack():void; theme: typeof palette.classic;
}) {
  const {width} = useWindowDimensions();
  const columns = Math.max(2,Math.floor(width/190));
  const cardWidth = (width-24)/columns-12;
  const initial = Math.floor((Math.min(state.lastViewed,specialCatalog.length)-1)/columns);
  const listData: SpecialListItem[] = useMemo(
    () => [...specialCatalog, { id: 'coming-soon', isComingSoon: true }],
    [],
  );

  return <View style={{flex:1}}>
    <View style={{padding:16,flexDirection:'row',alignItems:'center',gap:24}}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to Home"><Text style={{color:theme.accent,fontSize:18}}>Back</Text></Pressable>
      <Text style={{color:theme.textPrimary,fontSize:26,fontWeight:'700'}}>Specials</Text>
    </View>
    <FlatList key={columns} data={listData} numColumns={columns} initialScrollIndex={initial}
      keyExtractor={item=>item.id} initialNumToRender={columns*3} windowSize={5}
      getItemLayout={(_,index)=>({length:240,offset:240*index,index})}
      contentContainerStyle={{paddingHorizontal:12,paddingBottom:24}}
      renderItem={({item})=>
        'isComingSoon' in item ? (
          <ComingSoonCard width={cardWidth} theme={theme}/>
        ) : (
          <Card entry={item} width={cardWidth} state={state} onOpen={onOpen} theme={theme}/>
        )
      }/>
  </View>;
}
