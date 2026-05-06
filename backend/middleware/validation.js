import Joi from 'joi';

export const validateRegister = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        first_name: Joi.string().optional(),
        last_name: Joi.string().optional(),
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }

    req.body = value;
    next();
};

export const validateLogin = (req, res, next) => {
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }

    req.body = value;
    next();
};

export const validateProject = (req, res, next) => {
    const schema = Joi.object({
        name: Joi.string().required().min(3),
        description: Joi.string().optional(),
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }

    req.body = value;
    next();
};

export const validateTask = (req, res, next) => {
    const schema = Joi.object({
        title: Joi.string().required().min(3),
        description: Joi.string().allow(null).optional(),
        status: Joi.string().valid('todo', 'in_progress', 'done').optional(),
        assignee_id: Joi.number().allow(null).optional(),
        due_date: Joi.date().allow(null).optional(),
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }

    req.body = value;
    next();
};
