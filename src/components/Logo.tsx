import { Image, StyleSheet } from 'react-native';

interface LogoProps {
  size?: number;
}

export function Logo({ size = 44 }: LogoProps) {
  return (
    <Image
      source={require('../../assets/logo-small.png')}
      style={[styles.logo, { width: size, height: size, borderRadius: size * 0.22 }]}
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    resizeMode: 'contain',
  },
});
