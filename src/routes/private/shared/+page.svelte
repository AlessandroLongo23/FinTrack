<script lang="ts">
    import { t } from '$lib/i18n';
</script>

<div class="flex flex-row w-full h-[calc(100vh-5.25rem)] overflow-hidden p-5 gap-5">
    <div class="flex-1 flex items-center justify-center">
        <div class="card-padded text-center max-w-sm">
            <p class="section-title mb-2">{t('shared.title')}</p>
            <p class="text-sm" style="color: oklch(var(--muted-foreground));">
                {t('shared.description')}
            </p>
        </div>
    </div>
</div>