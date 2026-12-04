import os
from typing import Self
import torch
from PIL import Image
from transformers import CLIPProcessor, CLIPModel
import argparse
from pathlib import Path
import re
from dataclasses import dataclass
from enum import StrEnum, auto
from typing import Dict, List

class Language(StrEnum):
    """Supported languages"""
    FRENCH = "fr"
    ENGLISH = "en"
    SPANISH = "es"
    GERMAN = "de"
    ITALIAN = "it"
    JAPANESE = "ja"
    CHINESE = "zh"

class ImageType(StrEnum):
    """Enum for image categories"""
    LANDSCAPE = auto()
    PORTRAIT = auto()
    ARCHITECTURE = auto()
    FOOD = auto()
    ANIMAL = auto()
    VEHICLE = auto()
    ABSTRACT = auto()
    DOCUMENT = auto()
    ARTWORK = auto()
    NATURE = auto()
    INDOOR = auto()
    OUTDOOR = auto()
    GROUP = auto()
    OBJECT = auto()

# Translations for categories and connecting phrases
TRANSLATIONS: Dict[str, Dict[str, Dict[str, str]]] = {
    "fr": {
        "categories": {
            "landscape": "paysage",
            "portrait": "portrait",
            "architecture": "architecture",
            "food": "nourriture",
            "animal": "animal",
            "vehicle": "véhicule",
            "abstract": "abstrait",
            "document": "document",
            "artwork": "œuvre d'art",
            "nature": "nature",
            "indoor": "intérieur",
            "outdoor": "extérieur",
            "group": "groupe",
            "object": "objet"
        },
        "connectors": {
            "with": "avec",
            "elements": "éléments"
        }
    },
    "es": {
        "categories": {
            "landscape": "paisaje",
            "portrait": "retrato",
            "architecture": "arquitectura",
            "food": "comida",
            "animal": "animal",
            "vehicle": "vehículo",
            "abstract": "abstracto",
            "document": "documento",
            "artwork": "obra de arte",
            "nature": "naturaleza",
            "indoor": "interior",
            "outdoor": "exterior",
            "group": "grupo",
            "object": "objeto"
        },
        "connectors": {
            "with": "con",
            "elements": "elementos"
        }
    },
    # Add more languages as needed
}

@dataclass
class ProcessingOptions:
    """Configuration for image processing"""
    use_slug: bool
    remove_articles: bool
    output_dir: Path | None
    language: str

class ImageRenamer:
    def __init__(self: Self, language: str = "fr") -> None:
        try:
            # Load multilingual CLIP model and processor
            self.model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32-multilingual-v1")
            self.processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32-multilingual-v1")
            self.language = language
            
            # Get categories in the specified language
            self.categories = self._get_translated_categories()
        except Exception as e:
            raise RuntimeError(f"Failed to load CLIP model: {e}")
    
    def _get_translated_categories(self: Self) -> List[str]:
        """Get categories in the specified language"""
        if self.language == "en":
            return [str(cat.value) for cat in ImageType]
        elif self.language in TRANSLATIONS:
            translations = TRANSLATIONS[self.language]["categories"]
            return [translations.get(str(cat.value).lower(), str(cat.value)) 
                   for cat in ImageType]
        else:
            raise ValueError(f"Unsupported language: {self.language}")
    
    def _get_connector_phrase(self: Self, key: str) -> str:
        """Get connector phrase in the specified language"""
        if self.language == "en":
            return key
        return TRANSLATIONS[self.language]["connectors"].get(key, key)
    
    def remove_articles(self: Self, text: str) -> str:
        """Remove articles based on the language"""
        articles = {
            "en": r'\b(a|an|the)\b',
            "fr": r'\b(le|la|les|un|une|des)\b',
            "es": r'\b(el|la|los|las|un|una|unos|unas)\b',
            "de": r'\b(der|die|das|ein|eine)\b',
            # Add more languages as needed
        }
        pattern = articles.get(self.language, articles["en"])
        return re.sub(pattern, '', text).strip()
    
    def slugify(self: Self, text: str) -> str:
        """Convert text to slug format"""
        # Handle non-ASCII characters
        import unicodedata
        # Normalize unicode characters
        text = unicodedata.normalize('NFKD', text)
        # Remove accents
        text = ''.join(c for c in text if not unicodedata.combining(c))
        # Convert to ASCII
        text = text.encode('ascii', 'ignore').decode('ascii')
        # Replace spaces and special chars with hyphens
        text = re.sub(r'[^\w\s-]', '', text.lower())
        return re.sub(r'[-\s]+', '-', text).strip('-')
    
    def generate_description(self: Self, image_path: Path) -> str:
        """Generate a description for the image using CLIP"""
        if not image_path.exists():
            raise FileNotFoundError(f"Image file not found: {image_path}")
            
        try:
            image = Image.open(image_path).convert('RGB')
        except Exception as e:
            raise ValueError(f"Failed to open image {image_path}: {e}")

        inputs = self.processor(
            images=image,
            text=self.categories,
            return_tensors="pt",
            padding=True
        )
        
        try:
            with torch.no_grad():
                outputs = self.model(**inputs)
                
            logits_per_image = outputs.logits_per_image
            probs = logits_per_image.softmax(dim=1)
            
            # Get top categories
            top_probs, top_indices = probs[0].topk(3)
            top_categories = [self.categories[i] for i in top_indices]
            
            # Use translated connector phrases
            with_phrase = self._get_connector_phrase("with")
            elements_phrase = self._get_connector_phrase("elements")
            
            return f"{top_categories[0]} {with_phrase} {top_categories[1]} {elements_phrase}"
        except Exception as e:
            raise RuntimeError(f"Failed to generate description: {e}")
    
    def rename_images(
        self: Self, 
        input_dir: str | Path, 
        options: ProcessingOptions
    ) -> None:
        """Rename all images in the input directory"""
        input_path = Path(input_dir)
        output_path = options.output_dir if options.output_dir else input_path
        
        # Create output directory if it doesn't exist
        output_path.mkdir(parents=True, exist_ok=True)
        
        # Using frozenset for immutable set of extensions
        image_extensions = frozenset({'.jpg', '.jpeg', '.png', '.bmp', '.gif'})
        
        def is_valid_image(file: Path) -> bool:
            match file.suffix.lower():
                case '.jpg' | '.jpeg' | '.png' | '.bmp' | '.gif':
                    return True
                case _:
                    return False
        
        for image_file in filter(is_valid_image, input_path.iterdir()):
            try:
                description = self.generate_description(image_file)
                
                if options.remove_articles:
                    description = self.remove_articles(description)
                if options.use_slug:
                    description = self.slugify(description)
                
                new_name = f"{description}{image_file.suffix}"
                new_path = output_path / new_name
                
                counter = 1
                while new_path.exists():
                    base_name = (f"{description}-{counter}" if options.use_slug 
                               else f"{description} ({counter})")
                    new_name = f"{base_name}{image_file.suffix}"
                    new_path = output_path / new_name
                    counter += 1
                
                if options.output_dir:
                    import shutil
                    shutil.copy2(image_file, new_path)
                else:
                    image_file.rename(new_path)
                
                print(f"Renamed: {image_file.name} -> {new_name}")
                
            except Exception as e:
                print(f"Error processing {image_file.name}: {str(e)}")

def main() -> None:
    parser = argparse.ArgumentParser(description="AI-powered multilingual image renaming tool")
    parser.add_argument("input_dir", type=Path, help="Input directory containing images")
    parser.add_argument("--output_dir", type=Path, help="Output directory for renamed images (optional)")
    parser.add_argument("--no-slug", action="store_false", dest="use_slug",
                       help="Disable slug formatting")
    parser.add_argument("--keep-articles", action="store_false", dest="remove_articles",
                       help="Keep articles in names")
    parser.add_argument("--language", type=str, choices=[l.value for l in Language],
                       default="fr", help="Output language (default: French)")
    
    args = parser.parse_args()
    
    try:
        renamer = ImageRenamer(language=args.language)
        options = ProcessingOptions(
            use_slug=args.use_slug,
            remove_articles=args.remove_articles,
            output_dir=args.output_dir,
            language=args.language
        )
        renamer.rename_images(args.input_dir, options)
    except Exception as e:
        print(f"Error: {e}")
        exit(1)

if __name__ == "__main__":
    main()
