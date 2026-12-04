import { z, ZodSchema } from 'zod'
import { ALLOWED_LOCALES, MAX_IMAGES, MIN_CATEGORIES } from './consts';
import { TFunction } from './types';

/**
 * Frontend validation schemas for user input.
 * @param t i18n trnaslation function.
 * @returns validation schemas to use with zod safeParse.
 */
export const useValidationSchemas = async (t: TFunction) => {
    /* ----------- Auth validation schemas ---------- */
    const emailSchema = z.string().email({ message: t('string.email') }).max(255);
    const passwordSchema = z.string()
        .min(8, { message: t("password.min") })
        .regex(/[a-zA-Z]/, { message: t('password.case') })
        .regex(/[0-9]/, { message: t('password.number') })
        .regex(/[!@#$%^&*(),.?":{}|<>_\-+=\]^~`;:]/, { message: t('password.special') });

    const newUserSchema = z.object({
        politeness: z.string().min(1, { message: t('required') }).max(50),
        lastname: z.string().min(1, { message: t('required') }).max(255),
        firstname: z.string().min(1, { message: t('required') }).max(255),
        email: emailSchema,
        phone: z.string().max(100).nullable(),
        password: passwordSchema,
        password_confirmation: z.string().min(8, { message: t('required') }),
        address: z.string().nullable(),
        city: z.string().max(255).nullable(),
        zip: z.string().max(10, { message: t('string.max', { max: 10 }) }).nullable(),
        state: z.string().max(255).nullable(),
        country: z.string().max(255).nullable(),
        company: z.string().max(255).nullable(),
    })
        .refine(data => data.password === data.password_confirmation, {
            message: t('password.mismatch'),
            path: ["password_confirmation"],
        });

    const authUserSchema = z.object({
        email: emailSchema,
        password: z.string().min(8, { message: t('password.incorrect') }),
    });

    const passwordLinkSchema = z.object({
        email: emailSchema,
    });

    const passwordResetSchema = z.object({
        email: emailSchema,
        password: passwordSchema,
        password_confirmation: z.string().min(8, { message: t('required') }),
        token: z.string().length(64, { message: t('invalidLink') }),
    });

    /* ----------- Profile validation schemas ---------- */
    const updateUserSchema = z.object({
        politeness: z.string().min(1, { message: t('requiredSelect') }).max(50),
        lastname: z.string().min(1, { message: t('required') }).max(255),
        firstname: z.string().min(1, { message: t('required') }).max(255),
        phone: z.string().max(100).nullable(),
        address: z.string().default(""),
        city: z.string().max(255).default(""),
        zip: z.string().max(10, { message: t('string.max', { max: 10 }) }).default(""),
        state: z.string().max(255).default(""),
        country: z.string().max(255).default(""),
        company: z.string().max(255).default(""),
    });
    const updateUserLocaleSchema = z.object({
        locale: z.enum(['de', 'en', 'fr', 'it']).refine(val => ['de', 'en', 'fr', 'it'].includes(val), {
            message: t('string.locale', { locales: ALLOWED_LOCALES.join(", ") })
        })
    });

    /* ----------- Shared validation schema ---------- */
    const imageFileSchema = z.instanceof(File).refine((file) => {
        return ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type);
    }, {
        message: t('imageFormat')
    });

    /* ----------- Shop validation schemas ---------- */
    const phoneNumberSchema = z.string().superRefine((value, ctx) => {
        if (value.trim() === "") {
            ctx.addIssue({
                code: z.ZodIssueCode.too_small,
                minimum: 1,
                type: "string",
                inclusive: true,
                message: t('required'),
            });
            return; // Skip further validation if the field is empty
        }

        if (!/^\+[1-9]\d{1,14}$/.test(value)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t('phoneFormat'),
            });
        }
    });
    const newShopSchema = z.object({
        name: z.string().min(1, { message: t('required') }),
        description: z.string().min(1, { message: t('required') }),
        address: z.string().min(1, { message: t('required') }),
        latitude: z.number().min(1, { message: t('required') }),
        longitude: z.number().min(1, { message: t('required') }),
        state: z.string().min(1, { message: t('required') }).max(255),
        city: z.string().min(1, { message: t('required') }).max(255),
        zip: z.string().min(1, { message: t('required') }).max(10, { message: t('string.max', { max: 10 }) }),
        country: z.string().min(1, { message: t('requiredSelect') }).max(255),
        openingTime: z.string().nullable(),
        label: z.string().nullable(),
        phone: phoneNumberSchema,
        website: z.string().nullable(),
        type_id: z.number().min(1, { message: t('requiredSelect') }),
        categories_ids: z.array(z.number())
            .min(MIN_CATEGORIES, { message: t('requiredMultiSelect') }),
        new_images: z.array(imageFileSchema).max(5, { message: t('images.max', { count: MAX_IMAGES }) }).optional().nullable(),
    });

    const newReportSchema = z.object({
        reason: z.enum(["impersonification", "fake", "other"]),
        comment: z.string().nullable().optional(),
    }).superRefine((data, ctx) => {
        if (data.reason === "other" && (!data.comment || data.comment.trim() === '')) {
            ctx.addIssue({
                path: ["comment"],
                message: t('required'),
                code: z.ZodIssueCode.custom,
            });
        }
    });

    /* ----------- Product validation schemas ---------- */

    /* Validation schema for creating or updating a product */
    const newProductSchema = z.object({
        name: z.string().min(1, { message: t('required') }),
        description: z.string(),
        price_min: z.preprocess((val) => (val === "" ? null : val),
            z.number().max(50, { message: t('lowerValue') }).nullable()),
        price_max: z.preprocess((val) => (val === "" ? null : val),
            z.number().max(50, { message: t('lowerValue') }).nullable()),
        available: z.number().min(0, { message: t('required') }),
        unit: z.string().max(16, { message: t('string.max', { max: 16 }) }),
        deleted_image_ids: z.array(z.number()).nullable().optional(),
        new_images: z.array(imageFileSchema).max(5, { message: t('images.max', { count: MAX_IMAGES }) }).optional().nullable(),
    })
        // Ensure price_min is required if price_max is provided
        .refine(
            (data) => {
                if (data.price_max !== null) {
                    return data.price_min !== null;
                }
                return true;
            },
            {
                message: t('required'), // Custom error message for required field
                path: ["price_min"], // Error appears under `price_min`
            }
        )
        //   Ensure price_max > price_min when both provided
        .refine(
            (data) => {
                if (data.price_min !== null && data.price_max !== null) {
                    return data.price_max > data.price_min;
                }
                return true; // Skip validation if one of them is null
            },
            {
                message: t('number.higher', { than: t('labels.price') }),
                path: ["price_max"],
            }
        );



    return {
        emailSchema,
        passwordSchema,
        newUserSchema,
        authUserSchema,
        passwordLinkSchema,
        passwordResetSchema,
        updateUserSchema,
        updateUserLocaleSchema,
        newShopSchema,
        newProductSchema,
        imageFileSchema,
        newReportSchema,
    };
};

export function validateInput<T>(schema: ZodSchema<T>, data: T) {
    const validated = schema.safeParse(data)
    if (!validated.success) {
        const errorMessages = validated.error.issues.reduce((acc, error) => {
            const pathKey = error.path.join(".")
            acc[pathKey] = error.message
            return acc
        }, {} as Record<string, string>)

        return {
            success: false,
            errors: errorMessages,
        }
    }

    return { success: true, data: validated.data }
}
