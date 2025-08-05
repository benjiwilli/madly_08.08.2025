// Test script for navigation features
console.log('Testing Navigation Features...');

// Test 1: Check if theme is properly stored
console.log('\n=== Theme System Test ===');
const savedTheme = localStorage.getItem('madlab-theme');
console.log('Saved theme:', savedTheme || 'none (using system default)');

// Test 2: Check if notifications are working
console.log('\n=== Notifications System Test ===');
const notifications = localStorage.getItem('cpp-notifications-local');
console.log('Notifications in storage:', notifications ? 'Yes' : 'No');

// Test 3: Check if user preferences are working
console.log('\n=== User Preferences Test ===');
const userPrefs = localStorage.getItem('cppdl.user.prefs.v1');
console.log('User preferences in storage:', userPrefs ? 'Yes' : 'No');

if (userPrefs) {
  try {
    const prefs = JSON.parse(userPrefs);
    console.log('Feature flags count:', Object.keys(prefs.featureFlags || {}).length);
    console.log('Active features:', Object.values(prefs.featureFlags || {}).filter(Boolean).length);
  } catch (e) {
    console.log('Error parsing user preferences:', e.message);
  }
}

// Test 4: Check if dark mode CSS variables are available
console.log('\n=== Dark Mode CSS Test ===');
const root = document.documentElement;
const dataTheme = root.getAttribute('data-theme');
const hasDarkClass = root.classList.contains('dark');
console.log('data-theme attribute:', dataTheme);
console.log('dark class present:', hasDarkClass);

// Test 5: Check if CSS variables are defined
const computedStyle = getComputedStyle(root);
const bgColor = computedStyle.getPropertyValue('--color-background');
const fgColor = computedStyle.getPropertyValue('--color-foreground');
console.log('Background color variable:', bgColor);
console.log('Foreground color variable:', fgColor);

console.log('\n=== Test Complete ===');
console.log('If all tests pass, the navigation features should be working correctly.'); 