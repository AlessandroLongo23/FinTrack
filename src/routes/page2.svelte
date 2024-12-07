<script>
    let page = $state('login');

    let username = $state('');
    let email = $state('');
    let password = $state('');
    let terms = $state(false);
</script>

<div class='flex flex-row h-screen'>
    <div class='flex flex-col transition-all duration-500 { page == 'login' ? 'w-3/5' : 'w-1/2' } h-screen bg-neutral-900 text-white'>
        <div class="flex flex-col align-start gap-4 m-auto w-3/4">
            <h1 class='text-6xl font-bold'>FinTrack</h1>
            
            <h3 class='text-3xl'>
                Understand and Manage Your Finances with Ease
            </h3>

            <p class='text-xl'>
                FinTrack helps you take control of your financial health by providing comprehensive tools and resources tailored to your needs. Whether you’re a young professional, freelancer, or nearing retirement, FinTrack has something for everyone.
            </p>
        </div>
    </div>

    <div class='flex flex-col transition-all duration-500 { page == 'login' ? 'w-2/5' : 'w-1/2' } h-screen bg-neutral-700'>
        <form class='flex flex-col gap-2 bg-neutral-900 text-white rounded-lg p-8 m-auto w-2/3' autocomplete="off">
            {#if page === 'login'}
                <h1 class='text-4xl mb-4'>Login</h1>

                <h1 class='mb-8'>I don't have an account. <button onclick={() => { page = 'register' }} class="text-blue-500 hover:text-blue-600">Register now</button></h1>

                <label for='username'>Username</label>
                <input 
                    bind:value={username} 
                    type='text' 
                    id='username' 
                    class='bg-neutral-800 rounded p-2 mb-4'
                    style='border: 0 !important;'
                    autocomplete="off"
                />
                
                <label for='password'>Password</label>
                <input 
                    bind:value={password} 
                    type='password' 
                    id='password' 
                    class='bg-neutral-800 rounded p-2 mb-4'
                    style='border: 0 !important;'
                    autocomplete="new-password"
                />
                
                <a 
                    href='\home'
                    class='{ username && password ? 'bg-blue-500 hover:bg-blue-600 cursor-pointer' : 'bg-blue-500/50 pointer-events-none' } text-white rounded px-4 py-2 mx-auto mt-2' 
                >
                    Login
                </a>
            {:else} 
                <h1 class='text-4xl mb-4'>Register</h1>

                <h1 class='mb-8'>I already have an account. <button onclick={() => { page = 'login' }} class="text-blue-500 hover:text-blue-600">Go to login</button></h1>

                <label for='email'>Email</label>
                <input 
                    bind:value={email} 
                    type='text' 
                    id='email' 
                    class='bg-neutral-800 rounded p-2 mb-4'
                    style='border: 0 !important;'
                    autocomplete="off"
                />
                
                <label for='password'>Password</label>
                <input 
                    bind:value={password} 
                    type='password' 
                    id='password' 
                    class='bg-neutral-800 rounded p-2 mb-4'
                    style='border: 0 !important;'
                    autocomplete="new-password"
                />
                
                <div class="flex flex-row gap-4 justify-start">
                    <input bind:checked={terms} type="checkbox" id="terms" class="mr-2"/>
                    <label for="terms" class="text-sm">I agree to the terms and conditions</label>
                </div>
                    
                <a 
                    href='\home' 
                    disabled={!username || !password || !email || !terms}
                    class='{ email && password && terms ? 'bg-blue-500 hover:bg-blue-600 cursor-pointer' : 'bg-blue-500/50 pointer-events-none' } text-white rounded px-4 py-2 mx-auto mt-2'
                >
                    Registration
                </a>
            {/if}
        </form>
    </div>
</div>