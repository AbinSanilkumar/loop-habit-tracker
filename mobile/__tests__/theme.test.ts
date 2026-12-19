import {
  Colors,
  darkColors,
  lightColors,
  setActiveTheme,
} from '../src/theme/colors';
import { createThemedStyles } from '../src/theme/themedStyles';

describe('themed colors', () => {
  afterEach(() => {
    setActiveTheme('light');
  });

  it('uses the active palette for direct color reads', () => {
    setActiveTheme('light');
    expect(Colors.background).toBe(lightColors.background);

    setActiveTheme('dark');
    expect(Colors.background).toBe(darkColors.background);
  });

  it('resolves module-level style colors when the theme changes', () => {
    setActiveTheme('light');
    const styles = createThemedStyles({
      card: {
        backgroundColor: Colors.card,
        borderColor: Colors.border,
        color: '#FFFFFF',
      },
    });

    expect(styles.card).toMatchObject({
      backgroundColor: lightColors.card,
      borderColor: lightColors.border,
      color: '#FFFFFF',
    });

    setActiveTheme('dark');

    expect(styles.card).toMatchObject({
      backgroundColor: darkColors.card,
      borderColor: darkColors.border,
      color: '#FFFFFF',
    });
  });
});
