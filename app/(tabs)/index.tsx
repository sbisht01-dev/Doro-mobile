// app/(tabs)/index.tsx
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, Pressable, Dimensions, 
  ScrollView, FlatList, Modal, TouchableOpacity 
} from 'react-native';
import Animated, { 
  useSharedValue, useAnimatedStyle, withSpring, 
  withTiming, withSequence, Easing
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import * as ScreenOrientation from 'expo-screen-orientation';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { Theme } from '../../constants/themes';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ITEM_HEIGHT = 80;

// --- Custom Scroll Wheel ---
const TimeWheel = ({ data, selectedValue, onValueChange, label }) => {
  return (
    <View style={styles.wheelContainer}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.toString()}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
          if (data[index] !== undefined && data[index] !== selectedValue) {
            Haptics.selectionAsync();
            onValueChange(data[index]);
          }
        }}
        renderItem={({ item }) => {
          const isSelected = item === selectedValue;
          return (
            <View style={styles.wheelItem}>
              <Text style={[styles.wheelText, isSelected && styles.wheelTextSelected]}>
                {item.toString().padStart(2, '0')}
              </Text>
            </View>
          );
        }}
      />
      <Text style={styles.wheelLabel}>{label}</Text>
    </View>
  );
};

export default function HomeScreen() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  
  const [frequency, setFrequency] = useState(4);
  const [breakTime, setBreakTime] = useState(5);
  
  const [tags, setTags] = useState(['Design', 'Coding', 'Writing', 'Study']);
  const [selectedTag, setSelectedTag] = useState('Design');
  
  const [isActive, setIsActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [screenDims, setScreenDims] = useState({ width: SCREEN_WIDTH, height: SCREEN_HEIGHT });

  const [activeModal, setActiveModal] = useState<'none' | 'frequency' | 'break' | 'tags'>('none');

  const startButtonScale = useSharedValue(1);
  const progressWidth = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  
  // New Shared Value for Progress Bar Visibility
  const progressVisibility = useSharedValue(0);

  const hoursData = Array.from({ length: 24 }, (_, i) => i);
  const minsSecsData = Array.from({ length: 60 }, (_, i) => i);

  useEffect(() => {
    if (!isActive) {
      setSecondsLeft((hours * 3600) + (minutes * 60) + seconds);
    }
  }, [hours, minutes, seconds, isActive]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => setScreenDims(window));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => setSecondsLeft((prev) => prev - 1), 1000);
    } else if (secondsLeft === 0 && isActive) {
      handleSessionComplete();
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, secondsLeft]);

  useEffect(() => {
    const totalSeconds = (hours * 3600) + (minutes * 60) + seconds;
    const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
    progressWidth.value = withTiming(progress, { duration: 950, easing: Easing.linear });

    // Animate the progress bar layout entering/exiting
    progressVisibility.value = withTiming(isActive ? 1 : 0, { duration: 400, easing: Easing.out(Easing.ease) });

    if (isActive) {
      pulseScale.value = withTiming(1.02, { duration: 1000, easing: Easing.inOut(Easing.ease) }, () => {
        pulseScale.value = withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) });
      });
    } else {
      pulseScale.value = withSpring(1);
    }
  }, [secondsLeft, isActive]);

  const handleSessionComplete = () => {
    setIsActive(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const toggleTimer = () => {
    const totalSecs = (hours * 3600) + (minutes * 60) + seconds;
    if (totalSecs === 0) return; 

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsActive(!isActive);
  };

  const toggleFullscreen = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!isFullscreen) {
      setIsFullscreen(true);
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT);
    } else {
      setIsFullscreen(false);
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    }
  };

  const triggerPressAnimation = (scaleValue: Animated.SharedValue<number>) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scaleValue.value = withSequence(
      withSpring(0.94, { ...Theme.springs.bouncy }),
      withSpring(1, { ...Theme.springs.gentle })
    );
  };

  const startButtonStyle = useAnimatedStyle(() => ({ transform: [{ scale: startButtonScale.value }] }));
  const progressFillStyle = useAnimatedStyle(() => ({ width: `${progressWidth.value * 100}%` }));
  const timerPulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseScale.value }] }));
  
  // Smoothly expand the progress bar container when active
  const progressTrackStyle = useAnimatedStyle(() => ({
    height: progressVisibility.value * 6,
    opacity: progressVisibility.value,
    marginBottom: progressVisibility.value * 32, // Expands margin along with height
  }));

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isLandscape = screenDims.width > screenDims.height;

  if (isLandscape || isFullscreen) {
     return (
       <View style={[styles.fullscreenContainer, { width: screenDims.width, height: screenDims.height }]}>
         <Pressable style={styles.closeFullscreenBtn} onPress={toggleFullscreen}>
           <Text style={styles.closeText}>✕ Exit Fullscreen</Text>
         </Pressable>
         <Animated.View style={[styles.landscapeMain, timerPulseStyle]}>
           <Text style={styles.tagIndicator}>{selectedTag.toUpperCase()}</Text>
           <Text style={styles.landscapeTimeText}>{formatTime(secondsLeft)}</Text>
         </Animated.View>
         <View style={styles.landscapeProgressContainer}>
           <Animated.View style={[styles.landscapeProgressBar, progressFillStyle]} />
         </View>
       </View>
     );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable onPress={toggleFullscreen} style={styles.iconButton}>
          <Feather name="maximize" size={18} color={Theme.colors.primary} />
        </Pressable>
      </View>

      <Animated.View style={[styles.timerContainer, timerPulseStyle]}>
        {!isActive ? (
          <View style={styles.dialWrapper}>
            <View style={styles.dialContainer}>
              <View style={styles.selectionHighlight} pointerEvents="none" />
              <TimeWheel data={hoursData} selectedValue={hours} onValueChange={setHours} label="H" />
              <Text style={styles.colon}>:</Text>
              <TimeWheel data={minsSecsData} selectedValue={minutes} onValueChange={setMinutes} label="M" />
              <Text style={styles.colon}>:</Text>
              <TimeWheel data={minsSecsData} selectedValue={seconds} onValueChange={setSeconds} label="S" />
            </View>
            
            {/* Intensified Gradients. using exact RGBA representation of #0B0C10 */}
            <LinearGradient 
              colors={['rgba(11,12,16,1)', 'rgba(11,12,16,0.9)', 'rgba(11,12,16,0)']} 
              style={styles.fadeTop} 
              pointerEvents="none" 
            />
            {/* The bottom fade is extended slightly and extremely dense near the edge */}
            <LinearGradient 
              colors={['rgba(11,12,16,0)', 'rgba(11,12,16,0.95)', 'rgba(11,12,16,1)']} 
              locations={[0, 0.6, 1]}
              style={styles.fadeBottom} 
              pointerEvents="none" 
            />
          </View>
        ) : (
          <View style={styles.activeCountdownContainer}>
            <Text style={styles.activeTimeText}>{formatTime(secondsLeft)}</Text>
            <Text style={styles.subtitle}>Stay focused.</Text>
          </View>
        )}
      </Animated.View>

      {/* Animated Dynamic Progress Bar Track */}
      <Animated.View style={[styles.progressBarTrack, progressTrackStyle]}>
        <Animated.View style={[styles.progressBarFill, progressFillStyle]} />
      </Animated.View>

      <View style={styles.tagSection}>
        <Text style={styles.sectionLabel}>Focus Tag</Text>
        <View style={styles.tagInputRow}>
          <Pressable 
            disabled={isActive}
            style={[styles.tagDropdown, isActive && { opacity: 0.5 }]} 
            onPress={() => setActiveModal('tags')}
          >
            <Text style={styles.tagDropdownText}>{selectedTag}</Text>
            <Feather name="chevron-down" size={24} color={Theme.colors.textMuted} />
          </Pressable>
          
          <Pressable 
            disabled={isActive}
            style={[styles.addTagBtn, isActive && { opacity: 0.5 }]}
            onPress={() => {
              Haptics.selectionAsync();
              setTags([...tags, `New ${tags.length + 1}`]); 
            }}
          >
            <Feather name="plus" size={24} color={Theme.colors.background} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.configRow, isActive && { opacity: 0.5 }]}>
        <Pressable disabled={isActive} style={styles.pill} onPress={() => setActiveModal('frequency')}>
          <View style={styles.pillHeader}>
            <Text style={styles.pillLabel}>Frequency</Text>
            <Feather name="chevron-down" size={18} color={Theme.colors.textMuted} />
          </View>
          <Text style={styles.pillValue}>{frequency} Sessions</Text>
        </Pressable>

        <Pressable disabled={isActive} style={styles.pill} onPress={() => setActiveModal('break')}>
          <View style={styles.pillHeader}>
            <Text style={styles.pillLabel}>Break</Text>
            <Feather name="chevron-down" size={18} color={Theme.colors.textMuted} />
          </View>
          <Text style={styles.pillValue}>{breakTime} Min</Text>
        </Pressable>
      </View>

      <View style={styles.actionContainer}>
        <AnimatedPressable
          style={[styles.startPill, startButtonStyle, isActive && { backgroundColor: '#FF6B6B' }]}
          onPressIn={() => triggerPressAnimation(startButtonScale)}
          onPress={toggleTimer}
        >
          <Text style={[styles.startText, isActive && { color: '#FFFFFF' }]}>
            {isActive ? 'Pause Session' : 'Start Focus Session'}
          </Text>
        </AnimatedPressable>
      </View>

      <Modal transparent visible={activeModal !== 'none'} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>
              {activeModal === 'frequency' && 'Select Sessions'}
              {activeModal === 'break' && 'Select Break Time'}
              {activeModal === 'tags' && 'Select Focus Tag'}
            </Text>
            
            <ScrollView style={styles.sheetScroll}>
              {activeModal === 'tags' ? (
                tags.map((tag) => (
                  <TouchableOpacity 
                    key={tag} style={styles.sheetOption}
                    onPress={() => { Haptics.selectionAsync(); setSelectedTag(tag); setActiveModal('none'); }}
                  >
                    <Text style={[styles.sheetOptionText, selectedTag === tag && styles.sheetOptionActiveText]}>
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                (activeModal === 'frequency' ? [1,2,3,4,5,6,7,8] : [5,10,15,20,25,30]).map((val) => (
                  <TouchableOpacity 
                    key={val} style={styles.sheetOption}
                    onPress={() => {
                      Haptics.selectionAsync();
                      if (activeModal === 'frequency') setFrequency(val);
                      if (activeModal === 'break') setBreakTime(val);
                      setActiveModal('none');
                    }}
                  >
                    <Text style={styles.sheetOptionText}>
                      {val} {activeModal === 'frequency' ? 'Sessions' : 'Minutes'}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
            
            <TouchableOpacity style={styles.sheetCloseBtn} onPress={() => setActiveModal('none')}>
              <Text style={styles.sheetCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.colors.background, paddingHorizontal: 24, paddingTop: 50 },
  headerRow: { alignItems: 'flex-end', marginTop: 10 },
  iconButton: { paddingVertical: 10, paddingHorizontal: 12, backgroundColor: Theme.colors.surface, borderRadius: 20 },
  timerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Progress Bar now has zero margin/height baseline (handled by reanimated)
  progressBarTrack: { backgroundColor: Theme.colors.surface, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: Theme.colors.primary },
  
  // --- Timer Dial & Fade Styles ---
  dialWrapper: { position: 'relative', height: ITEM_HEIGHT * 3, width: 280 },
  dialContainer: { flexDirection: 'row', height: '100%', alignItems: 'center', justifyContent: 'center' },
  fadeTop: { position: 'absolute', top: 0, left: 0, right: 0, height: ITEM_HEIGHT * 1.1, zIndex: 10 },
  fadeBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: ITEM_HEIGHT * 1.2, zIndex: 10 },
  selectionHighlight: { position: 'absolute', top: ITEM_HEIGHT, width: '100%', height: ITEM_HEIGHT, backgroundColor: Theme.colors.surface, borderRadius: 24 },
  wheelContainer: { height: ITEM_HEIGHT * 3, width: 80, alignItems: 'center' },
  wheelItem: { height: ITEM_HEIGHT, justifyContent: 'center', alignItems: 'center' },
  wheelText: { fontSize: 44, fontWeight: '300', color: Theme.colors.textMuted },
  wheelTextSelected: { fontSize: 56, fontWeight: '500', color: Theme.colors.text },
  wheelLabel: { position: 'absolute', bottom: -20, color: Theme.colors.textMuted, fontSize: 12, fontWeight: '600' },
  colon: { fontSize: 48, color: Theme.colors.text, fontWeight: '200', paddingHorizontal: 5, paddingBottom: 10, zIndex: 5 },
  
  activeCountdownContainer: { alignItems: 'center' },
  activeTimeText: { fontSize: 90, fontWeight: '200', color: Theme.colors.text, letterSpacing: -3 },
  subtitle: { color: Theme.colors.textMuted, marginTop: 8, fontSize: 16 },

  // --- Flexible Tag Section ---
  tagSection: { marginBottom: 32 },
  sectionLabel: { fontSize: 12, fontWeight: '600', color: Theme.colors.textMuted, letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
  tagInputRow: { flexDirection: 'row', gap: 12 },
  tagDropdown: { flex: 1, flexDirection: 'row', backgroundColor: Theme.colors.surface, paddingVertical: 18, paddingHorizontal: 20, borderRadius: Theme.radii.largeTile, alignItems: 'center', justifyContent: 'space-between' },
  tagDropdownText: { color: Theme.colors.text, fontSize: 18, fontWeight: '500' },
  addTagBtn: { backgroundColor: Theme.colors.primary, width: 60, borderRadius: Theme.radii.largeTile, alignItems: 'center', justifyContent: 'center' },

  // --- Pills ---
  configRow: { flexDirection: 'row', gap: 16, marginBottom: 32 },
  pill: { flex: 1, backgroundColor: Theme.colors.surface, paddingVertical: 20, paddingHorizontal: 18, borderRadius: Theme.radii.largeTile },
  pillHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  pillLabel: { fontSize: 14, color: Theme.colors.textMuted },
  pillValue: { fontSize: 18, fontWeight: '600', color: Theme.colors.text },

  // --- Start Button ---
  actionContainer: { paddingBottom: 30 },
  startPill: { backgroundColor: Theme.colors.primary, paddingVertical: 22, borderRadius: Theme.radii.button, alignItems: 'center' },
  startText: { fontSize: 18, fontWeight: '700', color: Theme.colors.background },

  // --- Bottom Sheet Modal ---
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: Theme.colors.background, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 40, maxHeight: '60%' },
  sheetHandle: { width: 40, height: 4, backgroundColor: Theme.colors.surface, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 20, fontWeight: '600', color: Theme.colors.text, marginBottom: 16, textAlign: 'center' },
  sheetScroll: { marginBottom: 20 },
  sheetOption: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: Theme.colors.surface },
  sheetOptionText: { fontSize: 18, color: Theme.colors.textMuted, textAlign: 'center' },
  sheetOptionActiveText: { color: Theme.colors.primary, fontWeight: '700' },
  sheetCloseBtn: { backgroundColor: Theme.colors.surface, paddingVertical: 16, borderRadius: Theme.radii.button },
  sheetCloseText: { color: Theme.colors.text, textAlign: 'center', fontSize: 16, fontWeight: '600' },

  // --- Landscape ---
  fullscreenContainer: { backgroundColor: '#000000', justifyContent: 'center', alignItems: 'center' },
  closeFullscreenBtn: { position: 'absolute', top: 24, right: 24, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  closeText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  landscapeMain: { justifyContent: 'center', alignItems: 'center' },
  tagIndicator: { color: Theme.colors.primary, fontSize: 14, fontWeight: '700', letterSpacing: 3, marginBottom: -10 },
  landscapeTimeText: { fontSize: 150, fontWeight: '100', color: '#FFFFFF', letterSpacing: -5 },
  landscapeProgressContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 8, backgroundColor: 'rgba(255,255,255,0.05)' },
  landscapeProgressBar: { height: '100%', backgroundColor: Theme.colors.primary },
});