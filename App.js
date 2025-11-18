// YogaApp.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  FlatList,
  Animated,
  Dimensions,
  SafeAreaView
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Yoga poses data
const yogaPoses = [
  {
    id: '1',
    name: 'Mountain Pose',
    sanskrit: 'Tadasana',
    difficulty: 'beginner',
    category: 'standing',
    benefits: ['Improves posture', 'Strengthens legs', 'Relieves sciatica'],
    steps: [
      'Stand with feet together',
      'Distribute weight evenly',
      'Engage thigh muscles',
      'Lengthen spine',
      'Relax shoulders'
    ],
    duration: 30,
    image: '🧘‍♀️',
    color: '#4CAF50'
  },
  {
    id: '2',
    name: 'Downward Dog',
    sanskrit: 'Adho Mukha Svanasana',
    difficulty: 'beginner',
    category: 'inversion',
    benefits: ['Calms the brain', 'Strengthens arms', 'Stretches hamstrings'],
    steps: [
      'Start on hands and knees',
      'Lift hips toward ceiling',
      'Straighten legs gently',
      'Press hands firmly',
      'Hold for 5-8 breaths'
    ],
    duration: 45,
    image: '🐕',
    color: '#FF9800'
  },
  {
    id: '3',
    name: 'Warrior II',
    sanskrit: 'Virabhadrasana II',
    difficulty: 'beginner',
    category: 'standing',
    benefits: ['Strengthens legs', 'Opens hips', 'Improves concentration'],
    steps: [
      'Step feet wide apart',
      'Turn right foot out 90 degrees',
      'Bend right knee over ankle',
      'Arms parallel to floor',
      'Gaze over right hand'
    ],
    duration: 40,
    image: '⚔️',
    color: '#2196F3'
  },
  {
    id: '4',
    name: 'Tree Pose',
    sanskrit: 'Vrksasana',
    difficulty: 'intermediate',
    category: 'balance',
    benefits: ['Improves balance', 'Strengthens legs', 'Focuses mind'],
    steps: [
      'Stand on left foot',
      'Place right foot on inner left thigh',
      'Bring hands to prayer position',
      'Focus on a fixed point',
      'Hold for 30 seconds'
    ],
    duration: 35,
    image: '🌳',
    color: '#8BC34A'
  },
  {
    id: '5',
    name: 'Child\'s Pose',
    sanskrit: 'Balasana',
    difficulty: 'beginner',
    category: 'restorative',
    benefits: ['Relaxes back', 'Calms mind', 'Relieves stress'],
    steps: [
      'Kneel on floor',
      'Sit back on heels',
      'Fold forward',
      'Rest forehead on mat',
      'Arms extended or alongside body'
    ],
    duration: 60,
    image: '👶',
    color: '#9C27B0'
  }
];

const YogaApp = () => {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedPose, setSelectedPose] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [practiceTime, setPracticeTime] = useState(0);
  const [isPracticing, setIsPracticing] = useState(false);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [breatheAnim] = useState(new Animated.Value(0));

  const categories = ['all', 'standing', 'inversion', 'balance', 'restorative'];

  // Practice sequences
  const quickFlows = {
    morning: [
      { ...yogaPoses[0], duration: 30 },
      { ...yogaPoses[1], duration: 45 },
      { ...yogaPoses[2], duration: 40 },
      { ...yogaPoses[4], duration: 60 }
    ],
    energy: [
      { ...yogaPoses[0], duration: 20 },
      { ...yogaPoses[2], duration: 45 },
      { ...yogaPoses[3], duration: 35 },
      { ...yogaPoses[1], duration: 40 }
    ]
  };

  const [currentFlow, setCurrentFlow] = useState(quickFlows.morning);

  // Filter poses based on search and category
  const filteredPoses = yogaPoses.filter(pose => {
    const matchesSearch = pose.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pose.sanskrit.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || pose.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Start breathing animation
  const startBreathingAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(breatheAnim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        })
      ])
    ).start();
  };

  // Start practice session
  const startPractice = (flow = quickFlows.morning) => {
    setCurrentFlow(flow);
    setCurrentPoseIndex(0);
    setTimeLeft(flow[0].duration);
    setIsPracticing(true);
    setPracticeTime(0);
    startBreathingAnimation();
  };

  // Practice timer effect
  useEffect(() => {
    let interval;
    if (isPracticing) {
      interval = setInterval(() => {
        setPracticeTime(prev => prev + 1);
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Move to next pose
            if (currentPoseIndex < currentFlow.length - 1) {
              const nextIndex = currentPoseIndex + 1;
              setCurrentPoseIndex(nextIndex);
              return currentFlow[nextIndex].duration;
            } else {
              // Practice complete
              setIsPracticing(false);
              breatheAnim.stopAnimation();
              return 0;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPracticing, currentPoseIndex, currentFlow]);

  const scale = breatheAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3]
  });

  // Render different screens
  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return renderHomeScreen();
      case 'library':
        return renderLibraryScreen();
      case 'poseDetail':
        return renderPoseDetailScreen();
      case 'practice':
        return renderPracticeScreen();
      default:
        return renderHomeScreen();
    }
  };

  const renderHomeScreen = () => (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Yoga Flow</Text>
        <Text style={styles.subtitle}>Find your balance</Text>
      </View>

      <TouchableOpacity 
        style={styles.quickStart}
        onPress={() => startPractice()}
      >
        <Text style={styles.quickStartText}>Start Daily Practice</Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Flows</Text>
        
        <TouchableOpacity 
          style={[styles.flowCard, { backgroundColor: '#4CAF50' }]}
          onPress={() => startPractice(quickFlows.morning)}
        >
          <Text style={styles.flowName}>Morning Flow</Text>
          <Text style={styles.flowDetails}>15 min • Beginner</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.flowCard, { backgroundColor: '#2196F3' }]}
          onPress={() => startPractice(quickFlows.energy)}
        >
          <Text style={styles.flowName}>Energy Boost</Text>
          <Text style={styles.flowDetails}>20 min • Intermediate</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Explore</Text>
        <View style={styles.exploreGrid}>
          <TouchableOpacity 
            style={styles.exploreCard}
            onPress={() => setCurrentScreen('library')}
          >
            <Text style={styles.exploreEmoji}>📚</Text>
            <Text style={styles.exploreText}>Pose Library</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.exploreCard}
            onPress={() => setCurrentScreen('practice')}
          >
            <Text style={styles.exploreEmoji}>⏱️</Text>
            <Text style={styles.exploreText}>Practice</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  const renderLibraryScreen = () => (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search poses..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
        {categories.map(category => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryButtonSelected
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === category && styles.categoryTextSelected
            ]}>
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredPoses}
        keyExtractor={item => item.id}
        style={styles.posesList}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.poseCard}
            onPress={() => {
              setSelectedPose(item);
              setCurrentScreen('poseDetail');
            }}
          >
            <Text style={styles.poseEmoji}>{item.image}</Text>
            <View style={styles.poseInfo}>
              <Text style={styles.poseName}>{item.name}</Text>
              <Text style={styles.poseSanskrit}>{item.sanskrit}</Text>
              <Text style={[
                styles.poseDifficulty,
                { color: item.color }
              ]}>
                {item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1)}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );

  const renderPoseDetailScreen = () => {
    if (!selectedPose) return null;
    
    return (
      <ScrollView style={styles.container}>
        <View style={[styles.poseHeader, { backgroundColor: selectedPose.color }]}>
          <Text style={styles.poseHeaderEmoji}>{selectedPose.image}</Text>
          <Text style={styles.poseHeaderName}>{selectedPose.name}</Text>
          <Text style={styles.poseHeaderSanskrit}>{selectedPose.sanskrit}</Text>
        </View>

        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Benefits</Text>
          {selectedPose.benefits.map((benefit, index) => (
            <Text key={index} style={styles.benefitItem}>• {benefit}</Text>
          ))}
        </View>

        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Steps</Text>
          {selectedPose.steps.map((step, index) => (
            <Text key={index} style={styles.stepItem}>{index + 1}. {step}</Text>
          ))}
        </View>

        <View style={styles.detailSection}>
          <Text style={styles.sectionTitle}>Duration</Text>
          <Text style={styles.durationText}>{selectedPose.duration} seconds</Text>
        </View>

        <TouchableOpacity 
          style={[styles.startButton, { backgroundColor: selectedPose.color }]}
          onPress={() => {
            startPractice([selectedPose]);
            setCurrentScreen('practice');
          }}
        >
          <Text style={styles.startButtonText}>Practice This Pose</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderPracticeScreen = () => {
    if (!isPracticing && currentPoseIndex >= currentFlow.length - 1) {
      return (
        <View style={styles.container}>
          <View style={styles.completeSection}>
            <Text style={styles.completeEmoji}>🎉</Text>
            <Text style={styles.completeTitle}>Practice Complete!</Text>
            <Text style={styles.completeTime}>
              You practiced for {Math.floor(practiceTime / 60)} minutes
            </Text>
            <TouchableOpacity 
              style={styles.quickStart}
              onPress={() => setCurrentScreen('home')}
            >
              <Text style={styles.quickStartText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    const currentPose = currentFlow[currentPoseIndex];

    return (
      <View style={styles.container}>
        <View style={styles.practiceHeader}>
          <Text style={styles.currentPoseName}>{currentPose.name}</Text>
          <Text style={styles.practiceTimer}>{timeLeft}s</Text>
          <Text style={styles.practiceProgress}>
            {currentPoseIndex + 1} of {currentFlow.length}
          </Text>
        </View>

        <View style={styles.animationContainer}>
          <Animated.View 
            style={[
              styles.breathingCircle,
              { 
                transform: [{ scale }],
                backgroundColor: currentPose.color
              }
            ]}
          >
            <Text style={styles.poseEmojiLarge}>{currentPose.image}</Text>
            <Text style={styles.breathText}>
              {breatheAnim._value < 0.5 ? 'Breathe In' : 'Breathe Out'}
            </Text>
          </Animated.View>
        </View>

        <View style={styles.practiceControls}>
          <TouchableOpacity 
            style={styles.controlButton}
            onPress={() => {
              setIsPracticing(!isPracticing);
              if (!isPracticing) {
                startBreathingAnimation();
              } else {
                breatheAnim.stopAnimation();
              }
            }}
          >
            <Text style={styles.controlButtonText}>
              {isPracticing ? 'Pause' : 'Resume'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.controlButton, { backgroundColor: '#f44336' }]}
            onPress={() => {
              setIsPracticing(false);
              setCurrentScreen('home');
              breatheAnim.stopAnimation();
            }}
          >
            <Text style={styles.controlButtonText}>End</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.nextPose}>
          <Text style={styles.nextPoseText}>Next: {
            currentPoseIndex < currentFlow.length - 1 
              ? currentFlow[currentPoseIndex + 1].name 
              : 'Complete'
          }</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Navigation Header */}
      {currentScreen !== 'home' && (
        <View style={styles.navHeader}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => {
              if (currentScreen === 'practice' && isPracticing) {
                setIsPracticing(false);
                breatheAnim.stopAnimation();
              }
              setCurrentScreen(currentScreen === 'poseDetail' ? 'library' : 'home');
            }}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>
            {currentScreen === 'library' ? 'Pose Library' :
             currentScreen === 'poseDetail' ? 'Pose Details' :
             currentScreen === 'practice' ? 'Practice' : 'Yoga Flow'}
          </Text>
          <View style={styles.placeholder} />
        </View>
      )}

      {renderScreen()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 25,
    backgroundColor: '#4CAF50',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 32,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 5,
  },
  quickStart: {
    backgroundColor: '#FF9800',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  quickStartText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  section: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  flowCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  flowName: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  flowDetails: {
    color: 'white',
    opacity: 0.9,
    marginTop: 5,
  },
  exploreGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  exploreCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  exploreEmoji: {
    fontSize: 30,
    marginBottom: 10,
  },
  exploreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  searchInput: {
    backgroundColor: 'white',
    padding: 15,
    margin: 15,
    borderRadius: 12,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  categoryContainer: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  categoryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderRadius: 20,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryButtonSelected: {
    backgroundColor: '#4CAF50',
  },
  categoryText: {
    color: '#333',
    fontWeight: '500',
  },
  categoryTextSelected: {
    color: 'white',
  },
  posesList: {
    paddingHorizontal: 15,
  },
  poseCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  poseEmoji: {
    fontSize: 30,
    marginRight: 15,
  },
  poseInfo: {
    flex: 1,
  },
  poseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  poseSanskrit: {
    fontStyle: 'italic',
    color: '#666',
    marginTop: 2,
  },
  poseDifficulty: {
    marginTop: 5,
    fontWeight: '500',
  },
  poseHeader: {
    padding: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  poseHeaderEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  poseHeaderName: {
    fontSize: 28,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  poseHeaderSanskrit: {
    fontSize: 18,
    color: 'white',
    opacity: 0.9,
    fontStyle: 'italic',
    marginTop: 5,
  },
  detailSection: {
    padding: 20,
    backgroundColor: 'white',
    margin: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  benefitItem: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  stepItem: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
    lineHeight: 22,
  },
  durationText: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  startButton: {
    padding: 20,
    borderRadius: 15,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  practiceHeader: {
    padding: 25,
    backgroundColor: '#4CAF50',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  currentPoseName: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  practiceTimer: {
    fontSize: 48,
    color: 'white',
    fontWeight: 'bold',
    marginVertical: 10,
  },
  practiceProgress: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  animationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  breathingCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  poseEmojiLarge: {
    fontSize: 40,
    marginBottom: 10,
  },
  breathText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  practiceControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  controlButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  controlButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nextPose: {
    padding: 15,
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  nextPoseText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  completeSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  completeEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  completeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  completeTime: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '500',
  },
  navTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 60,
  },
});

export default YogaApp;
