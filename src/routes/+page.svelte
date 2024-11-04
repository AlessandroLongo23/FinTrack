<script>
    let page = $state('login');

    let username = $state('');
    let email = $state('');
    let password = $state('');
    let terms = $state(false);
</script>

<div class='flex flex-row h-screen '>
    <div class='flex flex-col transition-all duration-500 { page == 'login' ? 'w-3/5' : 'w-1/2' } h-screen bg-slate-100'>
        <div class="flex flex-col align-start gap-4 m-auto">
            <h1 class='text-6xl font-bold'>Your Financial Advisor</h1>
            
            <h3 class='text-3xl'>
                Talk with our BOT to get the answers you need
            </h3>
        </div>
    </div>

    <div class='flex flex-col transition-all duration-500 { page == 'login' ? 'w-2/5' : 'w-1/2' } h-screen bg-blue-300'>
        <form class='flex flex-col gap-2 bg-white rounded-lg p-8 m-auto w-2/3' autocomplete="off">
            {#if page === 'login'}
                <h1 class='text-4xl mb-4'>Login</h1>

                <h1 class='text-lg mb-4'>I don't have an account. <button onclick={() => { page = 'register' }} class="text-blue-500 hover:text-blue-600">Register now</button></h1>

                <label for='username' class='text-xl'>Username</label>
                <input 
                    bind:value={username} 
                    type='text' 
                    id='username' 
                    class='border rounded p-2 mb-4'
                    autocomplete="off"
                />
                
                <label for='password' class='text-xl'>Password</label>
                <input 
                    bind:value={password} 
                    type='password' 
                    id='password' 
                    class='border rounded p-2 mb-4'
                    autocomplete="new-password"
                />
                
                <a 
                    href='\dashboard' 
                    class='{ username && password ? 'bg-blue-500 hover:bg-blue-600' : 'bg-blue-500/50' } text-white rounded px-4 py-2 mx-auto mt-2 text-xl'
                >
                    Login
                </a>
            {:else} 
                <h1 class='text-4xl mb-4'>Register</h1>

                <h1 class='text-lg mb-4'>I already have an account. <button onclick={() => { page = 'login' }} class="text-blue-500 hover:text-blue-600">Go to login</button></h1>

                <label for='email' class='text-xl'>Email</label>
                <input 
                    bind:value={email} 
                    type='text' 
                    id='email' 
                    class='border rounded p-2 mb-4'
                    autocomplete="off"
                />
                
                <label for='password' class='text-xl'>Password</label>
                <input 
                    bind:value={password} 
                    type='password' 
                    id='password' 
                    class='border rounded p-2 mb-4'
                    autocomplete="new-password"
                />
                
                <div class="flex flex-row gap-4 justify-start">
                    <input bind:checked={terms} type="checkbox" id="terms" class="mr-2"/>
                    <label for="terms" class="text-sm">I agree to the terms and conditions</label>
                </div>
                    
                <a 
                    href='\dashboard' 
                    class='{ email && password && terms ? 'bg-blue-500 hover:bg-blue-600' : 'bg-blue-500/50' } text-white rounded px-4 py-2 mx-auto mt-2 text-xl'
                >
                    Registration
                </a>
            {/if}
        </form>
    </div>
</div>