import { TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Mic } from 'lucide-react-native';
import { useVoice } from '../../contexts/VoiceContext';

export function VoiceButton() {
  const router = useRouter();
  const { connect, isConnected } = useVoice();

  const handlePress = async () => {
    if (!isConnected) {
      await connect();
    }
    router.push('/voice-call');
  };

  return (
    <TouchableOpacity
      className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-primary-600 items-center justify-center shadow-lg"
      onPress={handlePress}
      activeOpacity={0.8}
      accessibilityLabel="Start voice call"
      accessibilityRole="button"
    >
      <Mic color="white" size={24} />
    </TouchableOpacity>
  );
}
