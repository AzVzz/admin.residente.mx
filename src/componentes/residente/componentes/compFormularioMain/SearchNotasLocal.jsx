import React, { useState } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

// Busca solo al dar Enter (o al limpiar con la X), no mientras se escribe.
export default function SearchNotasLocal({ searchTerm, setSearchTerm }) {
    const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm || '');

    const handleKeyDown = (event) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        setSearchTerm(localSearchTerm.trim());
    };

    const handleClearSearch = () => {
        setLocalSearchTerm('');
        setSearchTerm('');
    };

    return (
        <TextField
            placeholder="Buscar en todas las notas..."
            value={localSearchTerm}
            onChange={(event) => setLocalSearchTerm(event.target.value)}
            onKeyDown={handleKeyDown}
            inputProps={{ enterKeyHint: 'search' }}
            variant="outlined"
            size="small"
            fullWidth
            sx={{
                maxWidth: 360,
                '& .MuiOutlinedInput-root': {
                    borderRadius: '0.75rem',
                    backgroundColor: '#fff',
                    minHeight: 40,
                    '& fieldset': {
                        borderColor: 'rgba(0,0,0,0.12)',
                    },
                    '&:hover fieldset': {
                        borderColor: 'rgba(25,118,210,0.55)',
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: '#1976d2',
                        borderWidth: 1.5,
                    },
                },
                '& .MuiInputBase-input': {
                    fontSize: '0.875rem',
                    padding: '0.5rem 0.5rem',
                },
            }}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#757575', fontSize: '1.25rem' }} />
                    </InputAdornment>
                ),
                endAdornment: (localSearchTerm || searchTerm) && (
                    <InputAdornment position="end">
                        <IconButton
                            onClick={handleClearSearch}
                            size="small"
                            sx={{
                                color: '#757575',
                                '&:hover': { color: '#1976d2' },
                            }}
                        >
                            <ClearIcon fontSize="small" />
                        </IconButton>
                    </InputAdornment>
                ),
            }}
        />
    );
}
