import { AppError } from '../lib/app-error.js';
export function validateLogin(body){if(!body||typeof body.email!=='string'||!body.email.trim()||typeof body.password!=='string'||!body.password)throw new AppError(422,'VALIDATION_ERROR','Invalid request.');return{email:body.email.trim().toLowerCase(),password:body.password};}
