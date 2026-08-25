import tailwindcss from '@tailwindcss/vite'

const title = 'ESE Files'
const description =
	'ESE Files is a file sharing platform that allows the students of ESE department of KUET to upload and share files with others. It is a simple and easy to use platform that allows users to share without any hassle.'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: '2025-07-15',
	devtools: { enabled: false },
	typescript: { strict: true },
	css: ['~/assets/css/global.css'],
	router: { options: { sensitive: true } },
	vite: {
		build: { assetsInlineLimit: 0 },
		plugins: [tailwindcss()]
	},
	modules: ['@vite-pwa/nuxt'],

	app: {
		head: {
			title: title,
			htmlAttrs: { lang: 'en' },
			noscript: [{ textContent: 'Javascript is required to run this website' }],
			meta: [
				{ name: 'description', content: description },
				{ name: 'referrer', content: 'no-referrer' },
				{ name: 'author', content: 'Rifat Mahmud' },
				{ name: 'creator', content: 'Rifat Mahmud' },
				// for web app
				{ name: 'application-name', content: title },
				{ name: 'mobile-web-app-capable', content: 'yes' },
				{ name: 'apple-mobile-web-app-capable', content: 'yes' },
				{ name: 'apple-mobile-web-app-title', content: title },
				{
					name: 'apple-mobile-web-app-status-bar-style',
					content: 'black-translucent'
				},
				// open graph
				{ property: 'og:site:name', content: title },
				{ property: 'og:type', content: 'website' },
				{ property: 'og:title', content: title },
				{ property: 'og:description', content: description },
				// google site verification
				{
					name: 'google-site-verification',
					content: 'KQErkmXwGSoq_I8Rikbo_0cQFVjEbXSYE2sl_l-sMAo'
				}
			],
			link: [
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '16x16',
					href: '/logo/logo-16.png'
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '32x32',
					href: '/logo/logo-32.png'
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '48x48',
					href: '/logo/logo-48.png'
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '64x64',
					href: '/logo/logo-64.png'
				},
				{
					rel: 'icon',
					type: 'image/png',
					sizes: '180x180',
					href: '/logo/logo-180.png'
				},
				{
					rel: 'apple-touch-icon',
					type: 'image/png',
					sizes: '180x180',
					href: '/logo/logo-180.png'
				}
			]
		}
	},

	pwa: {
		registerType: 'autoUpdate',
		workbox: {
			globPatterns: ['**/*.{js,css,html,png,svg,jpg,ttf}'],
			navigateFallback: '/?csr=1',
			navigateFallbackDenylist: [/^\/download\?/],
			additionalManifestEntries: [
				{ url: '/?csr=1', revision: Date.now().toString() }
			],
			cleanupOutdatedCaches: true
		},
		manifest: {
			name: title,
			short_name: title,
			description: description,
			theme_color: '#22d3ee',
			background_color: '#ffffff',
			display: 'standalone',
			id: '/',
			icons: [
				{ src: '/logo/logo-192.png', sizes: '192x192', type: 'image/png' },
				{ src: '/logo/logo-512.png', sizes: '512x512', type: 'image/png' }
			]
		}
	}
})
