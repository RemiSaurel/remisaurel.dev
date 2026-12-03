<script setup lang="ts">
usePageSeo()

// Only what the list shows: the bodies would otherwise ship in the page payload
const { data } = await useAsyncData('posts', () => queryCollection('posts')
  .select('path', 'title', 'description', 'date', 'disabled')
  .order('date', 'DESC')
  .all())

// Posts grouped by MM/YY, newest first
const postGroups = computed(() => {
  if (!data.value)
    return []

  const grouped = data.value.reduce((acc, post) => {
    const date = new Date(post.date)
    const monthYear = `${String(date.getMonth() + 1).padStart(2, '0')}/${date
      .getFullYear()
      .toString()
      .slice(2)}`
    if (!acc[monthYear])
      acc[monthYear] = []
    acc[monthYear].push(post)
    return acc
  }, {} as Record<string, typeof data.value>)

  return Object.entries(grouped).map(([monthYear, posts]) => ({
    monthYear,
    posts,
  }))
})
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <div class="mb-16">
      <h1 class="m-0 text-2xl font-semibold">
        Posts
      </h1>
      <p class="max-w-2xl">
        You’ll find here some blog posts I’ve written. <br>
        Posts can be technical-oriented, personal thoughts, or anything else.
      </p>
    </div>
    <div class="flex flex-col gap-12 pl-4">
      <!-- CSS stagger instead of motion-v: the groups are visible in the prerendered HTML and the
           route doesn't wait on the motion chunk. `.enter` already honours reduced motion -->
      <div
        v-for="(group, groupIndex) in postGroups"
        :key="group.monthYear"
        class="enter [--enter-duration:0.5s] [--enter-y:20px] relative"
        :style="{ '--enter-delay': `${Math.min(groupIndex, 2) * 0.08}s` }"
      >
        <h2
          class="absolute z-0 my-1 cursor-default text-lg text-zinc-500 tracking-tight -left-4 -top-8 dark:text-zinc-400"
        >
          {{ group.monthYear }}
        </h2>
        <HoverList class="flex flex-col gap-1">
          <div v-for="p in group.posts" :key="p.path">
            <PostLine
              :to="p.path"
              :title="p.title"
              :description="p.description"
              :disabled="p.disabled"
              :date="p.date"
            />
          </div>
        </HoverList>
      </div>
    </div>
  </div>
</template>
