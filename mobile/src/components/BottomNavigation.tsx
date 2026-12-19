import React from 'react';
import { Pressable, View } from 'react-native';

import {
  HomeFilledIcon,
  HomeIcon,
  OverviewIcon,
  ProfileIcon,
  TargetIcon,
  TaskSquareIcon,
} from './DashboardIcons';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';

export type MainTab = 'home' | 'goals' | 'habits' | 'overview' | 'profile';

type TabItem = {
  id: MainTab;
  label: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
};

const ITEMS: TabItem[] = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'goals', label: 'Goals', Icon: TargetIcon },
  { id: 'habits', label: 'Habits', Icon: TaskSquareIcon },
  { id: 'overview', label: 'Overview', Icon: OverviewIcon },
  { id: 'profile', label: 'Profile', Icon: ProfileIcon },
];

type Props = {
  active: MainTab;
  onChange: (tab: MainTab) => void;
  bottomInset: number;
};

export default function BottomNavigation({
  active,
  onChange,
  bottomInset,
}: Props) {
  return (
    <View
      style={[
        styles.wrap,
        { paddingBottom: Math.max(bottomInset, 8) },
      ]}
    >
      <View accessibilityRole="tablist" style={styles.bar}>
        {ITEMS.map((item) => {
          const selected = item.id === active;
          const color = Colors.navy;
          const Icon =
            item.id === 'home' && selected ? HomeFilledIcon : item.Icon;

          return (
            <Pressable
              key={item.id}
              onPress={() => onChange(item.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={item.label}
              hitSlop={4}
              style={({ pressed }) => [
                styles.item,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.iconWrap,
                  selected && styles.iconWrapActive,
                ]}
              >
                <Icon size={22} color={color} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = createThemedStyles({
  wrap: {
    flexShrink: 0,
    paddingTop: 4,
    paddingHorizontal: 12,
    backgroundColor: Colors.background,
  },
  bar: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.dashboardNavBorder,
    backgroundColor: Colors.dashboardNav,
    paddingHorizontal: 6,
    elevation: 5,
    shadowColor: Colors.navy,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  item: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.68,
  },
  iconWrap: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
  },
  iconWrapActive: {
    backgroundColor: Colors.dashboardNavActive,
  },
});
