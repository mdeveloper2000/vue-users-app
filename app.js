const { createApp, onMounted, ref  } = Vue

const app = createApp({

    setup() {

        const api = 'https://randomuser.me/api/?results=50'
        const users = ref([])
        const loggedUser = ref(null)
        const suggestedUser = ref(null)
        const loading = ref(false)
        const invitations = ref([])
        const friends = ref([])
        const friendJustAdded = ref(null)
        const posts = ref([])
        const postContent = ref('')
        const currentProfile = ref(null)

        onMounted(async () => {            
            await getUsers()            
            selectRandomUser()            
        })

        const getUsers = async () => {
            try {
                const response = await fetch(api)
                const data = await response.json()
                users.value = data.results.map(user => ({
                    uuid: user.login.uuid,
                    firstName: user.name.first,
                    lastName: user.name.last,
                    thumbnail: user.picture.thumbnail,
                    picture: user.picture.large,
                    country: user.location.country,
                    city: user.location.city,                    
                    email: user.email,
                }))
                loggedUser.value = users.value[0]
            }
            catch(error) {
                console.log(error)
            }
        }

        const selectRandomUser = () => {
            if(!loggedUser.value) return
            const excludedUuids = new Set([
                loggedUser.value.uuid,
                ...friends.value.map(f => f.uuid)
            ])
            const availableUsers = users.value.filter(u => !excludedUuids.has(u.uuid))
            if(availableUsers.length === 0) return
            const index = Math.floor(Math.random() * availableUsers.length)
            suggestedUser.value = availableUsers[index]
        }

        const sendInvitation = () => {
            const user = suggestedUser.value            
            if(!user) return
            if(!invitations.value.find(i => i.uuid === user.uuid)) {
                invitations.value.push(user)
            }
            loading.value = true
            setTimeout(() => {
                selectRandomUser()
                loading.value = false
            }, 1000)
            setTimeout(() => {
                addFriend(user.uuid)
            }, 3500)
        }

        const addFriend = (uuid) => {
            const user = invitations.value.find(u => u.uuid === uuid)
            if(!user) return
            if(!friends.value.find(f => f.uuid === user.uuid)) {
                const chance = Math.floor(Math.random() * 4)
                if(chance === 3) {
                    friends.value.push(user)
                    friendJustAdded.value = {
                        uuid: user.uuid,
                        fullName: `${user.firstName} ${user.lastName}`,
                        thumbnail: user.thumbnail
                    }
                    invitations.value = invitations.value.filter(i => i.uuid !== user.uuid)
                    setTimeout(() => {
                        const toastEl = document.querySelector('.toast')                    
                        if(!toastEl) return
                        const toast = bootstrap.Toast.getOrCreateInstance(toastEl)
                        toast.show()
                    }, 500)                    
                }
            }
        }

        const deleteInvitation = (uuid) => {
            const user = invitations.value.find(u => u.uuid === uuid)
            if(!user) return
            invitations.value = invitations.value.filter(u => u.uuid !== uuid)
            if(!users.value.find(u => u.uuid === uuid)) {
                users.value.push(user)
            }
        }

        const addPost = () => {
            if(postContent.value.length > 0 && posts.value.length < 2) {
                const post = {
                    id: `post-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
                    content: postContent.value,
                    date: new Date(),
                    likes: 0,
                    canDelete: false
                }
                posts.value.push(post)
                postContent.value = ""
                setTimeout(() => {
                    const postToUpdate = posts.value.find(p => p.id === post.id)
                    if(postToUpdate) {
                        postToUpdate.likes = Math.floor(Math.random() * 10) + 1
                        postToUpdate.canDelete = true
                    }
                }, 10000)
            }
        }

        const deletePost = (id) => {
            const post = posts.value.find(p => p.id === id)
            if(!post) return
            posts.value = posts.value.filter(p => p.id !== id)            
        }

        const setCurrentProfile = (friend) => {
            currentProfile.value = friend
            const offcanvasEl = document.getElementById('friendProfileOffcanvas')
            const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl)
            offcanvas.show()
        }

        return { users, loggedUser, suggestedUser, loading, invitations, friends, friendJustAdded, posts, postContent, currentProfile, selectRandomUser, sendInvitation, deleteInvitation, addPost, deletePost, setCurrentProfile }
        
    }

})

app.mount('#app')