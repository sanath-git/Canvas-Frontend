// CanvasList.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CanvasService from '../services/CanvasService';
import Loader from './Loader';
import {
    Box,
    Card,
    CardActionArea,
    CardContent,
    CardMedia,
    Typography,
    Button,
} from '@mui/material';
import dayjs from 'dayjs';

type CanvasItem = {
    _id?: string;
    name?: string;
    width?: number;
    height?: number;
    image?: string;
    createdAt?: string;
    updatedAt?: string;
};

const CanvasList: React.FC = () => {
    const [canvases, setCanvases] = useState<CanvasItem[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const data = await CanvasService.getByOwner();
                setCanvases(data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    async function createCanvas() {
        try {
            const created = await CanvasService.create();
            const id = created._id || created.id || created.data?._id;
            if (id) {
                navigate(`/canvas/${id}`);
            } else {
                console.error('Create returned no id', created);
            }
        } catch (err) {
            console.error('Failed to create canvas', err);
        }
    }

    if (loading) return <Loader />;

    return (
        <Box p={3}>
            {/* Header with title and create button */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Current Projects</Typography>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={createCanvas}
                >
                    Create
                </Button>
            </Box>

            {canvases.length === 0 && (
                <Typography>No projects yet. Create one!</Typography>
            )}

            {/* List of projects */}
            <Box display="flex" flexWrap="wrap" gap={2}>
                {canvases.map((c) => (
                    <Card
                        key={c._id}
                        sx={{ width: 220, cursor: 'pointer' }}
                        onClick={() => navigate(`/canvas/${c._id}`)}
                    >
                        {c.image ? (
                            <CardMedia
                                component="img"
                                height="160"
                                image={c.image}
                                alt={c.name}
                            />
                        ) : (
                            <Box
                                height={160}
                                bgcolor="#f2f2f2"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                            >
                                <Typography color="textSecondary">No Image</Typography>
                            </Box>
                        )}
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                {c.name || 'Untitled'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Created: {c.createdAt ? dayjs(c.createdAt).format('DD MMM YYYY') : '-'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Updated: {c.updatedAt ? dayjs(c.updatedAt).format('DD MMM YYYY') : '-'}
                            </Typography>
                            {c.width && c.height && (
                                <Typography variant="body2" color="textSecondary">
                                    Size: {c.width} x {c.height}
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </Box>
        </Box>
    );
};

export default CanvasList;
