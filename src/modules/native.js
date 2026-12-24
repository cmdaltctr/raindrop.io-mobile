import { NativeModules } from 'react-native'

export const {
	isTablet,
	appVersion,
	longPressTimeout,
	openFileUrl,
	hapticLongPress
} = NativeModules.NativeBridge