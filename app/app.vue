<template>
	<div>
		<NuxtPwaManifest />
		<NuxtRouteAnnouncer />
		<div class="grid grid-rows-[auto_1fr_auto] min-h-dvh">
			<Header />
			<NuxtPage />
			<Footer />
		</div>
		<Notification />
	</div>
</template>
