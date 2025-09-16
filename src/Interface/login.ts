export interface FormData {
    email: string,
    password: string,
}
 
export interface FormValidate {
    email: string,
    password: string,
}

export interface ILogin {
    status: boolean,
    message: string,
    encrypted: string,
    Token: string,
    role: string
}