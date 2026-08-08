<script setup>
// Public marketing/intro page. Shown to anyone who isn't logged in —
// the router guard sends every protected route back here, and sends
// logged-in users away from here to the dashboard.
</script>

<template>
  <section class="hero">
    <div>
      <span class="pill">✦ YOUR PERSONAL LANGUAGE SPACE</span>
      <h2>Build a vocabulary<br />that stays with you.</h2>
      <p>
        Save English, German and Vietnamese words, quiz yourself, and track your progress — all in
        one focused place.
      </p>
      <div class="landing-actions">
        <RouterLink class="btn primary" to="/register">Create a free account →</RouterLink>
        <RouterLink class="btn secondary" to="/login">I already have an account</RouterLink>
      </div>
    </div>
    <div class="hero-orb">A<span>a</span></div>
  </section>

  <section class="landing-features stat-grid">
    <article class="card">
      <p class="eyebrow">SAVE</p>
      <h3>Your own vocabulary</h3>
      <p>Add words with translations, type and difficulty — organised the way you think.</p>
    </article>
    <article class="card">
      <p class="eyebrow">PRACTICE</p>
      <h3>Quick recall quizzes</h3>
      <p>Ten-question sessions in either direction, so translation becomes instinct.</p>
    </article>
    <article class="card">
      <p class="eyebrow">TRACK</p>
      <h3>Simple statistics</h3>
      <p>See your total words, favorites, and progress at a glance.</p>
    </article>
  </section>
</template>
