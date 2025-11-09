import { Router } from 'express';
import { AuthRequest } from '../middleware/auth';
import { supabase } from '../lib/supabase';
import { AppError } from '../middleware/errorHandler';
import { CreateIceMeasurementRequest } from '@ice-rink/shared';

const router = Router();

// Create new ice measurement
router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const { organization_id, measured_by, measurements, notes, avg_depth, min_depth, max_depth } =
      req.body as CreateIceMeasurementRequest;

    // Verify user belongs to organization
    if (req.user?.organization_id !== organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('ice_measurements')
      .insert({
        organization_id,
        measured_by,
        measurements,
        notes,
        avg_depth,
        min_depth,
        max_depth,
        measured_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw new AppError(error.message, 400);

    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// Get all measurements for organization
router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { organizationId, limit = 30, sort = 'measured_at:desc' } = req.query;

    if (req.user?.organization_id !== organizationId) {
      throw new AppError('Unauthorized', 403);
    }

    const [sortField, sortOrder] = (sort as string).split(':');

    let query = supabase
      .from('ice_measurements')
      .select(`
        *,
        users!ice_measurements_measured_by_fkey(full_name)
      `)
      .eq('organization_id', organizationId)
      .order(sortField, { ascending: sortOrder === 'asc' })
      .limit(Number(limit));

    const { data, error } = await query;

    if (error) throw new AppError(error.message, 400);

    // Transform data to include measured_by_name
    const transformedData = data?.map((item: any) => ({
      ...item,
      measured_by_name: item.users?.full_name || 'Unknown',
      users: undefined,
    }));

    res.json({ data: transformedData });
  } catch (error) {
    next(error);
  }
});

// Get single measurement
router.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('ice_measurements')
      .select(`
        *,
        users!ice_measurements_measured_by_fkey(full_name)
      `)
      .eq('id', id)
      .single();

    if (error) throw new AppError(error.message, 404);

    if (data.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const transformedData = {
      ...data,
      measured_by_name: data.users?.full_name || 'Unknown',
      users: undefined,
    };

    res.json(transformedData);
  } catch (error) {
    next(error);
  }
});

// Get latest measurement
router.get('/latest', async (req: AuthRequest, res, next) => {
  try {
    const { organizationId } = req.query;

    if (req.user?.organization_id !== organizationId) {
      throw new AppError('Unauthorized', 403);
    }

    const { data, error } = await supabase
      .from('ice_measurements')
      .select(`
        *,
        users!ice_measurements_measured_by_fkey(full_name)
      `)
      .eq('organization_id', organizationId)
      .order('measured_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new AppError(error.message, 400);
    }

    if (!data) {
      return res.json(null);
    }

    const transformedData = {
      ...data,
      measured_by_name: data.users?.full_name || 'Unknown',
      users: undefined,
    };

    res.json(transformedData);
  } catch (error) {
    next(error);
  }
});

// Delete measurement
router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const { data: existing } = await supabase
      .from('ice_measurements')
      .select('organization_id')
      .eq('id', id)
      .single();

    if (!existing || existing.organization_id !== req.user?.organization_id) {
      throw new AppError('Unauthorized', 403);
    }

    const { error } = await supabase
      .from('ice_measurements')
      .delete()
      .eq('id', id);

    if (error) throw new AppError(error.message, 400);

    res.json({ message: 'Measurement deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
