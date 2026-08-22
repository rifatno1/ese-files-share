export default (event: import('h3').H3Event) => {
	const options = getDefaultCookieOptions(false)
	deleteCookie(event, 'TokenS', options)
	deleteCookie(event, 'TokenP', options)
	deleteCookie(event, 'Stay', options)
}
