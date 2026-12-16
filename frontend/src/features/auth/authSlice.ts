import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { User } from "@/types/user"

interface AuthState {
    user: User | null
}

const initialState: AuthState = {
    user: null
}

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {

        // save the logged in user
        setUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload
        },
        // update the user details
        updateUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload
        },
        // clear the user when logging out
        logout: (state) => {
            state.user = null
        }
    }
})

export const { setUser, updateUser, logout } = authSlice.actions

export default authSlice.reducer