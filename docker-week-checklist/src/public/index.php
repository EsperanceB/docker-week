<?php
// Best Practices Checklist UI (frontend-only). PHP emits static HTML.
// No inline JS/CSS to satisfy CSP from nginx.conf.
?><!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Docker Best Practices Checklist</title>
		<link rel="stylesheet" href="/styles.css" />
	</head>
	<body>
		<header class="app-header">
			<h1>Docker Best Practices Checklist</h1>
		</header>

		<main class="container">
			<section class="legend" aria-label="Priority legend">
				<div class="legend-row">
					<span class="prio pill p0" aria-hidden="true"></span><span>Critical</span>
					<span class="prio pill p1" aria-hidden="true"></span><span>High</span>
					<span class="prio pill p2" aria-hidden="true"></span><span>Medium</span>
					<span class="prio pill p3" aria-hidden="true"></span><span>Low</span>
				</div>
				<button id="reset-all" class="link" type="button" title="Reset checklist to defaults">Reset all</button>
			</section>

			<div id="sections" class="sections" aria-live="polite"></div>
		</main>

		<script src="/app.js" defer></script>
	</body>
	</html>
