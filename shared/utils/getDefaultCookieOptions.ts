export default function (stay: boolean) {
	return {
		path: '/',
		secure: true,
		sameSite: 'strict',
		...(stay ? { maxAge: GP.COOKIE_MAX_AGE } : {})
	} as const
}
