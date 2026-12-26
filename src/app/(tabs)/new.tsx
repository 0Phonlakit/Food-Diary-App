// Placeholder route behind the centre tab button, which opens /add instead.
import { Redirect } from 'expo-router';

export default function NewTab() {
  return <Redirect href="/add" />;
}
