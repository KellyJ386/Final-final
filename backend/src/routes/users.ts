import { Router } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Get user profile
router.get('/profile', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        organizations!users_organization_id_fkey(name)
      `)
      .eq('id', userId)
      .single();

    if (error) throw new AppError(error.message, 404);

    const profile = {
      ...data,
      organization_name: data.organizations?.name,
      organizations: undefined,
    };

    res.json(profile);
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile', async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user?.id;
    const { full_name } = req.body;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const { data, error } = await supabase
      .from('users')
      .update({ full_name })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
